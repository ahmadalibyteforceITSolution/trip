import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import { env } from "./config/env";
import { healthRouter } from "./routes/health";
import { authRouter } from "./routes/auth";
import { publicRouter } from "./routes/public";
import { agencyRouter } from "./routes/agency";

export const app = express();

const allowedOrigins = Array.from(
  new Set([
    ...env.frontendUrl
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    "http://localhost:3000",
  ])
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "tripjodo-backend",
    version: "3.0",
    health: "/api/health",
    storefronts: "/api/storefronts",
  });
});

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api", publicRouter);
app.use("/api/agency", agencyRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "API route not found." });
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "Validation failed.",
      issues: err.flatten(),
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      res.status(409).json({
        error: "A record with that unique value already exists.",
        meta: err.meta,
      });
      return;
    }
    if (err.code === "P2025") {
      res.status(404).json({ error: "Requested record was not found." });
      return;
    }
  }

  console.error("Unhandled API error:", err);
  res.status(500).json({ error: "Internal server error." });
});
