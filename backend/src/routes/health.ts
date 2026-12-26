import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  res.json({
    status: "ok",
    service: "tripjodo-backend",
    version: "3.0",
    timestamp: new Date().toISOString(),
  });
});
