import { Router } from "express";
import {
  clearStaffSessionCookie,
  getStaffFromRequest,
  setStaffSessionCookie,
  verifyStaffCredentials,
} from "../lib/auth";
import { loginSchema } from "../lib/validation";

export const authRouter = Router();

authRouter.post("/login", (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid login details.",
      issues: parsed.error.flatten(),
    });
    return;
  }

  const { email, password } = parsed.data;
  if (!verifyStaffCredentials(email, password)) {
    res.status(401).json({ error: "Incorrect staff email or password." });
    return;
  }

  setStaffSessionCookie(res, email.toLowerCase());
  res.json({ authenticated: true, email: email.toLowerCase() });
});

authRouter.post("/logout", (_req, res) => {
  clearStaffSessionCookie(res);
  res.json({ authenticated: false });
});

authRouter.get("/me", (req, res) => {
  const session = getStaffFromRequest(req);
  if (!session) {
    res.json({ authenticated: false, email: null });
    return;
  }
  res.json({ authenticated: true, email: session.email });
});
