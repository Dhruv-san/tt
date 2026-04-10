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
    console.warn("⚠️ DATABASE_URL is not defined. Using mock fallback proxy.");

    // Return a proxy that mimics PrismaClient behavior with empty data
    return new Proxy({ _isMock: true } as any, {
      get: (target, prop) => {
        if (prop === "then") return undefined;
        if (prop === "_isMock") return true;
        if (prop === "$transaction") {
          return async (val: any) => {
            if (typeof val === 'function') return val(target);
            return val;
          };
        }

        // Handle common model access like db.user, db.test, etc.
        return new Proxy({}, {
          get: (modelTarget, modelProp) => {
            // Return async functions that resolve to empty values
            return async (args: any) => {
              const p = String(modelProp);
              if (p === "count") return 0;
              if (p === "findMany") return [];
              if (p === "findUnique" || p === "findFirst") return null;
              if (p === "create" || p === "update" || p === "delete" || p === "upsert" || p === "deleteMany" || p === "createMany" || p === "updateMany") {
                 console.warn(`Prisma mock: Ignoring write operation ${p} on ${String(prop)}`);
                 // Return a mock object that might satisfy some expectations
                 return { id: "mock-id", createdAt: new Date(), updatedAt: new Date() };
              }
              if (p === "aggregate" || p === "groupBy") return {};
              return null;
            };
          }
        });
      },
    }) as PrismaClient & { _isMock: boolean };
  }

  try {
     const pool = new Pool({ connectionString });
     const adapter = new PrismaNeon(pool);
     const client = new PrismaClient({ adapter: adapter as any }) as any;
     client._isMock = false;
     return client;
  } catch (error) {
    console.error("❌ Failed to initialize Prisma with Neon adapter:", error);
     // Fallback to standard client
     const client = new PrismaClient() as any;
     client._isMock = false;
     return client;
  }
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
