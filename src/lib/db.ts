import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Initializing. Phase:", process.env.NEXT_PHASE || "runtime");
  }

  // Build-time safety or missing URL: Return Proxy to avoid crashes during SSG
  if (!url || (isBuild && !url)) {
    if (isServer) console.warn("[DB] Using build-time proxy (DATABASE_URL missing or building).");
    return createMockProxy();
  }

  // Runtime: Use standard PrismaClient (Works with Neon & Render Postgres via pooled URL)
  try {
    if (isServer) console.log("[DB] Initializing standard PrismaClient...");
    const client = new PrismaClient();
    (client as any)._isMock = false;
    return client;
  } catch (error) {
    if (isServer) console.error("[DB] Runtime initialization error:", error);
    if (isBuild) return createMockProxy();
    throw error;
  }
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
      if (prop === '$on' || prop === '$use' || prop === '$extends') return () => ({});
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
