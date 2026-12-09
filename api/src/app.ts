// this is app.ts file
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorHandler } from "./middleware/error.js";
import authRouter from "./routes/auth.js";
import courseRouter from "./routes/courses.js";
import enrollmentsRouter from "./routes/enrollments.js";

import { CLIENT_URL } from "./config/env.js";

//Path Setup
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientBuildPath = path.join(currentDir, "..", "public");
const app = express();

app.use(express.json());
app.use(cookieParser());

if (process.env.NODE_ENV !== "production") {
  app.use(cors({ origin: CLIENT_URL, credentials: true }));
}
// Routes

app.use("/api/auth", authRouter);
app.use("/api/courses", courseRouter);
app.use("/api/enrollments", enrollmentsRouter);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
  });
});

// 404 catcher middleware
app.use("/api", (req, res, _next) => {
  res.status(404).json({
    status: 404,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

app.use(express.static(clientBuildPath));
app.get("/*splat", (req, res) => {
  res.sendFile(path.join(clientBuildPath, "index.html"));
});
// global error middleware
app.use(errorHandler);

export default app;
