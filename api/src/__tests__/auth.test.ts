import request from "supertest";
import app from "../app.js";
import User from "../models/user.js";

const email = "test@example.com";
describe("POST /api/auth/register", () => {
  it("creates a user and returns 201", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });
    const body = res.body as { user: { email: string }; token: string };
    expect(res.status).toBe(201);
    expect(body.user.email).toBe(email);
    expect(body.user).not.toHaveProperty("password");
    const cookies = res.headers["set-cookie"];
    if (!cookies) throw new Error("No set-cookie header on the response");
    expect(cookies[0]).toContain("accessToken");
    expect(cookies[0]).toContain("HttpOnly");
    expect(cookies[0]).toContain("SameSite=Lax");
    const user = await User.findOne({ email: email }).select("+password");
    expect(user).not.toBeNull();
    expect(user!.password).not.toBe("password123");
    expect(user!.password).toMatch(/^\$2[aby]\$/);
  });
  it("returns 409 error with duplicate email", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });
    expect(res.status).toBe(409);
  });

  it("returns 400 error if password too short", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "passwor",
    });
    const body = res.body as { errors: [{ field: string; message: string }] };
    expect(res.status).toBe(400);
    expect(body.errors[0].field).toBe("password");
    expect(body.errors[0].message).toBe(
      "Password must be at least 8 characters",
    );
  });

  it("returns 400 error if email not provided", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      password: "passwor1234",
    });
    const body = res.body as { errors: [{ field: string; message: string }] };
    expect(res.status).toBe(400);
    expect(body.errors[0].field).toBe("email");
  });

  it("Strips the role field from request body", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password1234",
      role: "instructor",
    });

    const user = await User.findOne({ email: email });
    expect(res.status).toBe(201);
    expect(user!.role).toBe("student");
  });
});

describe("POST /api/auth/login", () => {
  it("Logs the user in and returns 200", async () => {
    // Create a user
    await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });

    // log the user in

    const res = await request(app).post("/api/auth/login").send({
      email: email,
      password: "password123",
    });

    // assert
    const body = res.body as { user: { email: string }; token: string };
    expect(res.status).toBe(200);
    expect(body.user.email).toBe(email);
    expect(body.user).not.toHaveProperty("password");
    const cookies = res.headers["set-cookie"];
    if (!cookies) throw new Error("No set-cookie header on the response");
    expect(cookies[0]).toContain("accessToken");
    expect(cookies[0]).toContain("HttpOnly");
    expect(cookies[0]).toContain("SameSite=Lax");
  });

  it("returns 401 for a wrong password", async () => {
    // Create a user
    await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });

    // log the user in

    const res = await request(app).post("/api/auth/login").send({
      email: email,
      password: "password124",
    });

    expect(res.status).toBe(401);
  });
  it("returns 401 for an unknown email", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: email,
      password: "password123",
    });

    expect(res.status).toBe(401);
  });

  it("returns an identical response for a wrong password and an unknown email", async () => {
    // Create a user
    await request(app).post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });

    // log the user in

    const res1 = await request(app).post("/api/auth/login").send({
      email: email,
      password: "password124",
    });

    const res2 = await request(app).post("/api/auth/login").send({
      email: "unknown@unknown.com",
      password: "password123",
    });

    expect(res1.status).toBe(res2.status);
    expect(res1.body).toEqual(res2.body);
  });
});

describe("GET /api/auth/me", () => {
  it("Gets the logged in user details and returns 200", async () => {
    // Create a user
    const userAgent = request.agent(app);
    await userAgent.post("/api/auth/register").send({
      name: "Test User",
      email: email,
      password: "password123",
    });

    const res = await userAgent.get("/api/auth/me");

    // assert
    const body = res.body as {
      message: string;
      user: { email: string; role: string };
    };
    expect(res.status).toBe(200);
    expect(body.user.email).toBe(email);
    expect(body.user).not.toHaveProperty("password");
    expect(body.user.role).toBe("student");
  });

  it("returns 401 without a cookie", async () => {
    const res = await request(app).get("/api/auth/me");
    // assert
    expect(res.status).toBe(401);
  });
});
