import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Init logic. Phase:", process.env.NEXT_PHASE || "runtime");
    if (url) {
       const masked = url.substring(0, 15) + "..." + url.substring(url.length - 5);
       console.log("[DB] URL identified: " + masked);
    } else {
       console.log("[DB] NO DATABASE_URL found in environment.");
    }
  }

  // During static build on CI/Render, we use a proxy if DB is not available
  if (isBuild && !url) {
    console.log("[DB] Build phase without URL, using mock proxy.");
    return createMockProxy();
  }

  if (url && url.trim() !== "") {
    try {
      if (isServer) {
        console.log("[DB] Constructing PrismaClient with PrismaNeon Adapter...");
        neonConfig.webSocketConstructor = ws;
      }

      // Correct Prisma 7 + Neon pattern: Pass the connection string to the adapter constructor
      const adapter = new PrismaNeon(new Pool({ connectionString: url }));

      const client = new PrismaClient({
        adapter,
        log: ['error', 'warn'],
      });
      (client as any)._isMock = false;
      return client;
    } catch (error) {
      if (isServer) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        console.error("[DB] Prisma failed to initialize:", errorMsg);
      }
      if (isBuild) return createMockProxy();
      throw error;
    }
  }

  return createMockProxy();
};

function createMockProxy() {
  const mockModel = {
    count: async () => 0,
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    create: async (data: any) => ({ id: "mock-id", ...data }),
    update: async (data: any) => ({ id: "mock-id", ...data }),
    delete: async () => ({ id: "mock-id" }),
    upsert: async (data: any) => ({ id: "mock-id", ...data }),
    createMany: async () => ({ count: 0 }),
    updateMany: async () => ({ count: 0 }),
    deleteMany: async () => ({ count: 0 }),
    aggregate: async () => ({}),
    groupBy: async () => [],
    _count: { select: async () => ({}) }
  };

  const proxy = new Proxy({} as PrismaClient, {
    get: (target, prop) => {
      if (prop === "_isMock") return true;
      if (prop === "then") return undefined;
      if (prop === '' || prop === '') return async () => {};
      if (prop === '') return async (fn: any) => {
        if (typeof fn === 'function') {
          const mockTx = new Proxy({}, {
            get: (t, p) => {
               if (typeof p === 'string' && /^[A-Za-z]/.test(p)) return mockModel;
               return undefined;
            }
          });
          return fn(mockTx);
        }
        return [];
      };
      if (prop === '' || prop === '' || prop === '') return () => ({});
      if (prop === '' || prop === '' || prop === '' || prop === '') return async () => [];

      if (typeof prop === 'string' && /^[A-Za-z]/.test(prop)) {
        return mockModel;
      }
      return undefined;
    },
  });
  return proxy;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
