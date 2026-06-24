import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  // Use a proxy during build if no URL is present to prevent SSG failures
  if (isBuild && !url) {
    console.log("🛠️ Build Phase: Using Mock Prisma Client Proxy");
    return createMockProxy();
  }

  if (!url) {
    console.warn("⚠️ DATABASE_URL is not defined. Using mock proxy.");
    return createMockProxy();
  }

  console.log("🔌 Initializing SCOREVAULT Database Connection (Prisma 7 Adapter)...");

  try {
    const pool = new pg.Pool({ connectionString: url });
    const adapter = new PrismaPg(pool);
    return new PrismaClient({
      adapter,
      log: ["error"],
    });
  } catch (error) {
    console.error("Failed to initialize Prisma Client:", error);
    return createMockProxy();
  }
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
