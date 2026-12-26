import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

function resolveDatabaseUrl(): string | undefined {
  const configured = process.env.DATABASE_URL || "file:./dev.db";
  if (
    process.env.VERCEL === "1" &&
    configured.startsWith("file:") &&
    !configured.startsWith("file:/tmp/")
  ) {
    const tmpDbPath = "/tmp/tripjodo.db";
    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        "/var/task/prisma/dev.db",
        path.resolve(process.cwd(), "prisma/dev.db"),
        path.resolve(__dirname, "../prisma/dev.db"),
        path.resolve(__dirname, "../../prisma/dev.db"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          fs.copyFileSync(candidate, tmpDbPath);
          break;
        }
      }
    }
    return `file:${tmpDbPath}`;
  }
  return undefined;
}

const resolvedUrl = resolveDatabaseUrl();

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
