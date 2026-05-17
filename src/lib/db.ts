import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import ws from 'ws';

// Set up for serverless environments
neonConfig.webSocketConstructor = ws;

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Init logic. Phase:", process.env.NEXT_PHASE || "runtime");
  }

  // FORCE MOCK PROXY DURING BUILD
  // This prevents any attempt to connect to the database during 'next build'
  // which is crucial for static generation and environments without DB access at build time.
  if (isBuild) {
    if (isServer) console.log("[DB] Build phase detected. Using Mock Proxy.");
    return createMockProxy();
  }

  // Runtime
  if (url && url.trim() !== "") {
    try {
      if (isServer) {
        const masked = url.substring(0, 15) + "..." + url.substring(url.length - 5);
        console.log("[DB] URL identified: " + masked);
        console.log("[DB] Constructing PrismaClient with Neon Adapter...");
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
      if (isServer) console.error("[DB] Prisma failed to initialize:", error);
      throw error;
    }
  }

  if (isServer) console.error("[DB] NO DATABASE_URL found. Falling back to Mock Proxy.");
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
      if (prop === '$transaction') return async (fn: any) => (typeof fn === 'function' ? fn(new Proxy({}, { get: () => mockModel })) : []);
      if (prop === '$on' || prop === '$use' || prop === '$extends') return () => ({});

      if (typeof prop === 'string' && /^[a-z]/.test(prop)) return mockModel;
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
