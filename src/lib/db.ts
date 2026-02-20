import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

// Set up for Neon serverless in Node.js
if (typeof window === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    console.warn("⚠️ DATABASE_URL is not defined. Prisma client will fail on first query.");
    // Return a proxy that throws descriptive error on access
    return new Proxy({} as PrismaClient, {
      get: (target, prop) => {
        if (prop === "then") return undefined;
        return () => {
          throw new Error(
            "PrismaClient was initialized without DATABASE_URL. Please set the environment variable."
          );
        };
      },
    });
  }

  try {
     const pool = new Pool({ connectionString });
     const adapter = new PrismaNeon(pool);
     return new PrismaClient({ adapter: adapter as any });
  } catch (error) {
    console.error("❌ Failed to initialize Prisma with Neon adapter:", error);
     // Fallback to standard client
     return new PrismaClient();
  }
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
