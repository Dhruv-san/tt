import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

// Set up for serverless environments
if (typeof window === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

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
      return fallback;
    }
  }

  return databaseUrl;
}

const resolvedUrl = resolveDatabaseUrl();

let prisma: PrismaClient;

// Build phase check or missing URL
if (process.env.NEXT_PHASE === "phase-production-build" || !resolvedUrl) {
  // We need to provide a dummy adapter or be very careful.
  // Since we are in Prisma 7 with no URL in schema, we MUST provide an adapter.
  // Let's use a dummy Neon adapter if URL is missing to satisfy the constructor.
  const dummyPool = new Pool({ connectionString: "postgres://dummy:dummy@localhost:5432/dummy" });
  const dummyAdapter = new PrismaNeon(dummyPool);

  prisma = new PrismaClient({
    adapter: dummyAdapter,
    log: ["error"],
  });

  // Add a flag for debugging
  (prisma as any)._isMock = true;
} else {
  try {
    const pool = new Pool({ connectionString: resolvedUrl });
    const adapter = new PrismaNeon(pool);
    prisma = new PrismaClient({
      adapter,
      log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });
  } catch (err) {
    console.error("[DB] Failed to initialize Prisma with Neon adapter:", err);
    // Fallback to dummy to prevent crash in Prisma 7
    const dummyPool = new Pool({ connectionString: "postgres://dummy:dummy@localhost:5432/dummy" });
    const dummyAdapter = new PrismaNeon(dummyPool);
    prisma = new PrismaClient({
      adapter: dummyAdapter,
      log: ["error"],
    });
  }
}

export const db = globalForPrisma.prisma ?? prisma;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
