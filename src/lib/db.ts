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

      const pool = new Pool({ connectionString: url });
      const adapter = new PrismaNeon(pool);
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
    create: async () => ({ id: "mock-id", email: "mock@example.com", name: "Mock User" }),
    update: async () => ({ id: "mock-id" }),
    delete: async () => ({ id: "mock-id" }),
    upsert: async () => ({ id: "mock-id" }),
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
      if (prop === '$connect' || prop === '$disconnect') return async () => {};
      if (prop === '$transaction') return async (fn: any) => {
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
      if (prop === '$on' || prop === '$use' || prop === '$extends') return () => ({});
      if (prop === '$queryRaw' || prop === '$executeRaw') return async () => [];

      if (typeof prop === 'string' && /^[A-Za-z]/.test(prop)) {
        // Lowercase the property name for model access to match typical Prisma client usage
        // but Prisma client uses the exact casing from the schema.
        // Most models in our schema are PascalCase, but access is usually camelCase.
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
