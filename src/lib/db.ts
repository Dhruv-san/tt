import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function resolveDatabaseUrl() {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const postgresUrl = process.env.POSTGRES_URL?.trim();
  const neonUrl = process.env.NEON_DATABASE_URL?.trim();

  if (!databaseUrl) {
    const fallback = postgresUrl || neonUrl;
    if (fallback) {
      process.env.DATABASE_URL = fallback;
      console.warn("[DB] DATABASE_URL not provided. Falling back to POSTGRES_URL/NEON_DATABASE_URL.");
      return fallback;
    }
  }

  return databaseUrl;
}

const resolvedUrl = resolveDatabaseUrl();
const directUrl = process.env.DIRECT_URL?.trim();

if (!resolvedUrl) {
  console.error("[DB] No database URL found. Set DATABASE_URL (or POSTGRES_URL / NEON_DATABASE_URL).");
}

if (resolvedUrl && directUrl) {
  try {
    const runtimeHost = new URL(resolvedUrl).host;
    const directHost = new URL(directUrl).host;

    if (runtimeHost !== directHost) {
      console.warn(`[DB] DATABASE_URL host (${runtimeHost}) differs from DIRECT_URL host (${directHost}). This can point Prisma runtime and migrations to different databases.`);
    }
  } catch (error) {
    console.warn("[DB] Could not parse DATABASE_URL or DIRECT_URL for host validation.");
  }
}

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
