import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const createPrismaClient = () => {
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;

  // Use a proxy during build if no URL is present to prevent SSG failures
  if (isBuild && !url) {
    console.log("🛠️ Build Phase: Using Mock Prisma Client Proxy");
    return createMockProxy();
  }

  console.log("🔌 Initializing SCOREVAULT Database Connection...");

  return new PrismaClient({
    log: ["error"],
  });
};

function createMockProxy() {
  const mockModel = {
    count: async () => 0,
    findMany: async () => [],
    findUnique: async () => null,
    findFirst: async () => null,
    create: async () => ({ id: "mock-id" }),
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

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
