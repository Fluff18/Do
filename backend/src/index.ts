import express from "express";
import cors from "cors";
import helmet from "helmet";

import { errorHandler } from "./middleware/errorHandler";
import usersRouter from "./routes/users";
import tasksRouter from "./routes/tasks";
import subtasksRouter from "./routes/subtasks";
import statsRouter from "./routes/stats";

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

// ── Security & parsing ──────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// ── Health check ────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/users", usersRouter);

// Nested user routes
app.use("/api/users/:userId/tasks", tasksRouter);
app.use("/api/users/:userId/subtasks", subtasksRouter);
app.use("/api/users/:userId/stats", statsRouter);

// Top-level resource routes (PATCH/DELETE by id)
app.use("/api/tasks", tasksRouter);
app.use("/api/subtasks", subtasksRouter);

// ── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// ── Error handler ────────────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Do API running on http://localhost:${PORT}`);
  console.log(`   ENV: ${process.env.NODE_ENV ?? "development"}`);
});

export default app;
