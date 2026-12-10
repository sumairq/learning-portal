# Learning Portal

An e-learning platform built from scratch with the MERN stack and TypeScript.
Instructors publish courses with lessons, students enrol and track their
progress through them.

**Live:** https://learning-portal.fly.dev
Demo student: `ayesha.student@example.com` / `password123`

Built by hand as a portfolio project, with attention to schema design,
authorisation, and the failure modes that are easy to get wrong.

## Status

The API is complete for the core loop and covered by integration tests. The
client currently handles authentication; course browsing and enrolment screens
are in progress.

| Area                                    | State          |
| --------------------------------------- | -------------- |
| Auth (register, login, logout, session) | Done, tested   |
| Courses (create, list, detail)          | Done, tested   |
| Enrolments (enrol, list, progress)      | Done, tested   |
| Reviews                                 | Not started    |
| Client: auth screens                    | Done           |
| Client: course browsing                 | In progress    |
| Deployment                              | Live on Fly.io |

## Stack

**Backend:** Node.js, Express, TypeScript, MongoDB with Mongoose, Zod, JWT,
bcrypt
**Frontend:** React, TypeScript, Vite, TanStack Query, React Router, Tailwind
**Testing:** Jest, Supertest, mongodb-memory-server
**Tooling:** ESLint with type-aware rules, Docker, GitHub Actions, Fly.io

## Running it

Requires Node 22 and a MongoDB connection string (Atlas free tier works).

```bash
# API
cd api
npm install
cp .env.example .env      # add MONGO_URI and JWT_SECRET
npm run dev

# Client, in a second terminal
cd client
npm install
npm run dev
```

The client needs no environment file. It calls the API on relative paths, and
Vite proxies `/api` to port 5000 in development.

Or build the whole thing as a single container, which is what gets deployed:

```bash
docker build -t learning-portal .
docker run --env-file api/.env -p 5000:5000 learning-portal
```

## Seeding

```bash
cd api
SEED_TARGET=learning-portal-dev npm run seed
```

The script wipes `users`, `courses` and `enrollments` before inserting,
which makes a misdirected run destructive. It reads the connected
database name and refuses unless `SEED_TARGET` matches. With the
variable unset it refuses outright, so a run from the wrong shell fails.

Instructors are seeded directly: registration strips `role` from the
request body by design, so there is no API path to creating one.

Their password is generated at run time and printed once to the
terminal. It is not committed, not stored in an environment variable
and not held anywhere else, because nothing in the demo requires
logging in as an instructor. An instructor can create courses, so a
password sitting in this repository would let anyone add courses to the
live site. If the printed value is lost, re-seed.

The student password is hardcoded and published above.

## API

| Method | Path                        | Access        |
| ------ | --------------------------- | ------------- |
| POST   | `/api/auth/register`        | Public        |
| POST   | `/api/auth/login`           | Public        |
| POST   | `/api/auth/logout`          | Public        |
| GET    | `/api/auth/me`              | Authenticated |
| POST   | `/api/courses`              | Instructor    |
| GET    | `/api/courses`              | Public        |
| GET    | `/api/courses/:id`          | Public        |
| POST   | `/api/enrollments`          | Student       |
| GET    | `/api/enrollments/my`       | Authenticated |
| PATCH  | `/api/enrollments/progress` | Authenticated |

## Design decisions

### Schema: what gets embedded, what gets referenced

Two questions decide it. Can this grow without bound, and who controls the
growth?

Lessons are **embedded** in a course. A course can have tens of lessons, the number
is set by the instructor, and the course page needs them all at once. One query
serves the page and the document stays far below MongoDB's 16MB limit.

Enrolments and reviews are **referenced**, each holding its own `courseId`. Both
grow with user behaviour, so neither has a top limit. Critically, the relationship
lives on the many side: `Course` holds no array of enrolment ids, because an
array of ids on the parent can grow just as unboundedly as the documents would.

A student's completed lessons are **embedded** in their enrolment, as an array
of lesson ids. Bounded by the course's lesson count, and read whenever the
enrolment is read. Ids rather than copies, so renaming a lesson does not leave
stale titles in every student's progress.

### Duplicate enrolment: two layers, two jobs

A student must not enrol in the same course twice. Checking first is not enough:

```ts
const existing = await Enrollment.findOne({ userId, courseId });  // check
if (existing) return res.status(409)...
await Enrollment.create({ ... });                                  // act
```

Two simultaneous requests can both pass the check before either writes.
Check-then-act is not atomic, and no amount of application code closes that gap.

So the correctness guarantee is a compound unique index on
`{ courseId, userId }`, which the database enforces regardless of timing. The
application check stays, but for a different reason: it produces a clear
message on the common path, where the index only produces a duplicate-key error
that has to be flattened into a generic 409.

The same reasoning drives `$addToSet` rather than `$push` for marking lessons
complete. A double-click or a retry cannot record the same lesson twice,
because the check and the write happen in one database operation.

### Authentication: httpOnly cookies

The JWT is sent in an httpOnly cookie, not in the response body. JavaScript
cannot read it, so an XSS vulnerability cannot steal it.

The tradeoff is CSRF, since cookies travel automatically on any request to the
origin. `sameSite: lax` covers the common cases; CSRF tokens would be the
complete answer. Neither approach is strictly safer than the other, they fail
differently, and cookies are the better default for a browser client.

One consequence shapes the whole frontend: the client cannot inspect its own
login state. "Who am I" becomes a request to `/api/auth/me`, and its answer
lives in a TanStack Query cache rather than in component state. A 401 from that
endpoint is treated as data (`null`, meaning logged out) rather than an error,
because being logged out is a normal condition and not a failure.

### One origin

The client and API are served from the same Fly app: Express serves the built
static files and falls through to `index.html` for any path it does not
recognize as an API route.

The alternative was a static host for the client and a separate API, which is
the more common shape. It breaks the cookie. Browsers decide same-site by
registrable domain, and PaaS domains like `fly.dev` and `pages.dev` are on the
Public Suffix List precisely so one tenant's cookies cannot reach another's.
Two apps under the same provider are still cross-site, so a `sameSite: lax`
cookie would never be sent.

Fixing that means `sameSite: none`, which gives back the CSRF protection that
motivated the cookie choice in the first place. Collapsing to one origin keeps
it instead, and removes CORS entirely rather than configuring it.

### Two denormalisations, pointing opposite ways

`amountPaid` is copied onto the enrolment at the moment of enrolling. An
enrolment is a record of a transaction, and the amount is a fact about that
moment. Reading the price from the course at display time would mean raising a
course's price silently rewrites what every past student appears to have paid.

`avgRating` and `reviewCount` are also stored on the course rather than
computed, but for the opposite reason: they are a **derived summary** that
should track its source, recomputed whenever a review changes. The read path
(every course page load) is far hotter than the write path.

### Trusting the client with nothing it should not set

Fields that establish identity or ownership come from the verified token, never
the request body:

- `role` is stripped from registration requests, so nobody can sign up as an
  instructor
- `instructorId` on a new course comes from the token, so an instructor cannot
  create a course owned by someone else
- `userId` on an enrolment likewise

Request filters are whitelisted for the same reason. Passing `req.query`
straight into a Mongoose query lets a client inject operators
(`?title[$ne]=null`), which can lead to an authentication bypass.

### Validation at the edge

Zod schemas validate every request body as middleware, before the controller
runs, and TypeScript types are inferred from the same schemas. One definition
produces both the runtime check and the compile-time type, so the two do not drift.

Library errors are translated to HTTP status codes at the error handler rather
than defaulting everything to 500: Mongoose validation failures become 400,
duplicate-key errors become 409, malformed ObjectIds become 400.

## Testing

Integration tests run against a real MongoDB in memory, so schema validation,
unique indexes and query operators actually execute rather than being mocked.
Collections are cleared between tests, so no test depends on another's state.

```bash
cd api
npm test
```

The tests worth pointing at are the ones protecting decisions that a reasonable
future edit could silently undo:

- A client-supplied `role` is stripped, so registration always creates a student
- Both login failure modes return byte-identical responses, so an attacker
  cannot enumerate which emails have accounts
- Enrolling twice leaves exactly one record, not just a 409
- Marking the same lesson complete twice leaves one entry
- Two students see only their own enrolments

## CI

Every pull request runs lint, type checks and tests as three parallel jobs, all
required to pass before merging.

The type check job matters as the development runs through `tsx`
and tests through `@swc/jest`, and both strip types without checking them.
Nothing in the normal loop runs the compiler.

## Not built yet

- Course update and delete, which need ownership checks beyond a role check
- Reviews
- Refresh tokens. The access token expires in 15 minutes with no renewal path
- An endpoint for creating instructors. Registration deliberately strips `role`,
  so instructors currently have to be seeded directly
- Video hosting. Lessons store a URL; for production we will have S3 with pre-signed URLs
