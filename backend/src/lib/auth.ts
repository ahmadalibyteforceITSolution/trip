import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";

export const SESSION_COOKIE_NAME = "tripjodo_staff_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

interface SessionPayload {
  email: string;
  exp: number;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", env.authSecret)
    .update(encodedPayload)
    .digest("base64url");
}

export function verifyStaffCredentials(email: string, password: string): boolean {
  const emailMatch = safeEqual(email.trim().toLowerCase(), env.staffEmail.trim().toLowerCase());
  const passwordMatch = safeEqual(password, env.staffPassword);
  return emailMatch && passwordMatch;
}

export function createStaffSessionToken(email: string): string {
  const payload: SessionPayload = {
    email,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(encoded);
  return `${encoded}.${signature}`;
}

export function verifyStaffSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expectedSig = signPayload(encoded);
  if (!safeEqual(signature, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!decoded.email || typeof decoded.exp !== "number" || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export function setStaffSessionCookie(res: Response, email: string): void {
  const token = createStaffSessionToken(email);
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProd,
    path: "/",
    maxAge: SESSION_TTL_MS,
  });
}

export function clearStaffSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.isProd,
    path: "/",
  });
}

export function getStaffFromRequest(req: Request): SessionPayload | null {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  return verifyStaffSessionToken(rawToken);
}

export interface StaffRequest extends Request {
  staff?: SessionPayload;
}

export function requireStaff(req: StaffRequest, res: Response, next: NextFunction): void {
  const session = getStaffFromRequest(req);
  if (!session) {
    res.status(401).json({ error: "Staff authentication required." });
    return;
  }
  req.staff = session;
  next();
}
