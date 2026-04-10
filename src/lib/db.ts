import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Init logic triggered. Phase:", process.env.NEXT_PHASE || "runtime");
    if (url) {
      console.log("[DB] Found DATABASE_URL. Character count: " + url.length);
    } else {
      console.error("[DB] DATABASE_URL NOT FOUND in any standard env var!");
    }
  }

  // Use Proxy if building to prevent build-time failures during static generation
  if (isBuild && !url) {
    if (isServer) console.warn("[DB] Build fallback active.");
    return createMockProxy();
  }

  // Runtime or Build-time with valid URL
  if (url && url.trim() !== "") {
    try {
      if (isServer) console.log("[DB] Attempting Prisma connection...");
      const client = new PrismaClient({
        datasources: {
          db: {
            url: url,
          },
        },
        log: ['error', 'warn'],
      });
      (client as any)._isMock = false;
      return client;
    } catch (error) {
      if (isServer) console.error("[DB] Prisma failed to initialize:", error);
      if (isBuild) return createMockProxy();
      throw error;
    }
  }

  // If we reach here at runtime without a URL, it's a configuration failure.
  if (isServer) console.error("[DB] CRITICAL: Operating in fallback mode at runtime.");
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
