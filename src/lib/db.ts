import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import ws from 'ws';

// Set up for serverless environments (Node.js)
if (typeof window === 'undefined') {
  neonConfig.webSocketConstructor = ws;
}

const isServer = typeof window === 'undefined';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const createPrismaClient = () => {
  const rawUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  // 1. Build Phase Isolation - Crucial for static generation
  if (isBuild) {
    return createMockProxy();
  }

  // 2. Singleton initialization for Runtime
  // Ensure we have a valid connection string before attempting to use adapter
  const url = (rawUrl && typeof rawUrl === 'string' && rawUrl.length > 10 && !rawUrl.includes('undefined'))
              ? rawUrl.trim()
              : null;

  if (url) {
    try {
      const pool = new Pool({
        connectionString: url,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      const adapter = new PrismaNeon(pool);

      const client = new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error', 'warn'],
      });

      (client as any)._isMock = false;

      if (process.env.NODE_ENV !== "production") {
        console.log("Prisma initialized with Neon adapter");
      }

      return client;
    } catch (error) {
      if (isServer) console.error("Prisma initialization failed:", error);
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

      if (typeof prop === 'string' && prop.startsWith('$')) {
        return async () => (prop === '$queryRaw' || prop === '$queryRawUnsafe' ? [] : {});
      }

      if (typeof prop === 'string' && /^[a-z]/.test(prop)) return mockModel;
      return undefined;
    },
  });
  return proxy;
}

// Export the singleton instance
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (isServer && process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
