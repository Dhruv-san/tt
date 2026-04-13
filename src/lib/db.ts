import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  // Build-time safety: return proxy if building and no URL is present
  if (isBuild && !url) {
    return createMockProxy();
  }

  try {
    // In some Prisma 7 setups, the constructor requires options to not be empty
    // even if it picks up the config from prisma.config.ts.
    // Providing 'log' satisfies the check.
    const client = new PrismaClient({
      log: ['error', 'warn'],
    });

    (client as any)._isMock = false;
    return client;
  } catch (error) {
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
