import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

const url = process.env.DATABASE_URL;
const directUrl = process.env.DIRECT_URL;
const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

// Startup Guards - Task 4
if (!isBuild && typeof window === 'undefined') {
  if (!url) {
    throw new Error('CRITICAL: DATABASE_URL environment variable is not set');
  }
  if (!directUrl) {
    throw new Error('CRITICAL: DIRECT_URL environment variable is not set');
  }
}

const createPrismaClient = () => {
  const isServer = typeof window === 'undefined';

  // Strictly enforce mock proxy during build - Task 4 (implied)
  if (isBuild) {
    return createMockProxy();
  }

  if (url && url.trim() !== "") {
    try {
      if (isServer) {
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
        console.error("[DB] Prisma failed to initialize with adapter:", errorMsg);
      }
      return createMockProxy();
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
      if (prop === '$queryRaw' || prop === '$executeRaw' || prop === '$queryRawUnsafe' || prop === '$executeRawUnsafe') return async () => [];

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
