import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Initializing. Phase:", process.env.NEXT_PHASE || "runtime");
  }

  // Build-time safety: If we are building and the URL is missing, return the Proxy.
  if (!url && isBuild) {
    console.warn("[DB] Build-time fallback enabled.");
    return createMockProxy();
  }

  if (url) {
    try {
      if (url.includes('neon.tech')) {
        console.log("[DB] Using Neon Serverless Adapter");
        if (isServer) {
          neonConfig.webSocketConstructor = ws;
        }
        const pool = new Pool({ connectionString: url });
        const adapter = new PrismaNeon(pool);
        const client = new PrismaClient({ adapter });
        (client as any)._isMock = false;
        return client;
      }

      console.log("[DB] Using standard PrismaClient");
      const client = new PrismaClient();
      (client as any)._isMock = false;
      return client;
    } catch (error) {
      console.error("[DB] Initialization error:", error);
      if (isBuild) return createMockProxy();
      throw error;
    }
  }

  if (isServer) {
    console.error("[DB] CRITICAL: No DATABASE_URL found!");
  }
  return createMockProxy();
};

function createMockProxy() {
  const mockModel = {
    count: async () => 0,
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    create: async () => ({}),
    update: async () => ({}),
    delete: async () => ({}),
    upsert: async () => ({}),
    createMany: async () => ({}),
    updateMany: async () => ({}),
    deleteMany: async () => ({}),
    aggregate: async () => ({}),
    groupBy: async () => [],
    _count: { select: async () => ({}) }
  };

  const proxy = new Proxy({} as PrismaClient, {
    get: (target, prop) => {
      if (prop === "_isMock") return true;
      if (prop === "then") return undefined;
      if (typeof prop === 'string' && /^[a-z]/.test(prop)) return mockModel;
      if (prop === '$connect' || prop === '$disconnect') return async () => {};
      if (prop === '$transaction') return async (fn: any) => (typeof fn === 'function' ? fn(new Proxy({}, { get: () => mockModel })) : []);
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
