import { PrismaClient } from "@prisma/client";

const isServer = typeof window === 'undefined';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const createPrismaClient = () => {
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  // 1. Build Phase Isolation
  if (isBuild) {
    if (isServer && process.env.NODE_ENV !== "production") {
      console.log("[DB] Build phase: using mock proxy");
    }
    return createMockProxy();
  }

  // 2. Standard Singleton Initialization
  try {
    const client = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error', 'warn'],
    });

    if (isServer && process.env.NODE_ENV !== "production") {
      console.log("[DB] Initialized standard PrismaClient");
    }

    (client as any)._isMock = false;
    return client;
  } catch (error) {
    if (isServer) console.error("[DB] Prisma failed to initialize:", error);
    // If standard fails, return mock to keep the server alive
    return createMockProxy();
  }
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

// Singleton pattern
export const db = globalForPrisma.prisma ?? createPrismaClient();

if (isServer && process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
