import { PrismaClient } from "@prisma/client";
import { Pool, neonConfig } from '@neondatabase/serverless';
import { PrismaNeon } from '@prisma/adapter-neon';
import ws from 'ws';

const isServer = typeof window === 'undefined';

// Configure Neon for Node.js environments
if (isServer) {
  neonConfig.webSocketConstructor = ws;
}

const createPrismaClient = () => {
  const rawUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  if (isServer) {
    console.log("[DB] Init logic. Phase:", process.env.NEXT_PHASE || "runtime");
  }

  // 1. Build Phase Isolation
  if (isBuild) {
    if (isServer) console.log("[DB] Build phase detected. Using Mock Proxy.");
    return createMockProxy();
  }

  // 2. Runtime Initialization
  // Ensure we have a string and it's not "undefined" or "null"
  const url = (rawUrl && typeof rawUrl === 'string' && rawUrl.length > 10 && !rawUrl.includes('undefined'))
              ? rawUrl.trim()
              : null;

  if (url) {
    try {
      if (isServer) {
        const masked = url.substring(0, 10) + "..." + url.substring(url.length - 5);
        console.log(`[DB] Valid URL identified. Masked: ${masked}`);
        console.log("[DB] Constructing PrismaClient with Neon Adapter...");
      }

      const pool = new Pool({ connectionString: url });
      const adapter = new PrismaNeon(pool);

      const client = new PrismaClient({
        adapter,
        log: ['error', 'warn'],
      });

      (client as any)._isMock = false;

      // Basic connectivity test at runtime
      if (isServer) {
        client.$connect()
          .then(() => console.log("[DB] Connection successful"))
          .catch((err) => console.error("[DB] Runtime connection test failed:", err.message));
      }

      return client;
    } catch (error) {
      if (isServer) console.error("[DB] Prisma initialization error:", error);
      return createMockProxy();
    }
  }

  if (isServer) {
    console.warn("[DB] NO VALID DATABASE_URL. Falling back to Mock Proxy.");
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

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (isServer) {
  globalForPrisma.prisma = db;
}
