import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  // Hardcoded check for common render/neon env var names
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  const isServer = typeof window === 'undefined';
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

  if (isServer) {
    console.log("[DB] STARTUP LOGGING");
    console.log("[DB] Phase:", process.env.NEXT_PHASE || "runtime");

    if (url) {
      console.log("[DB] DATABASE_URL found. Length:", url.length);
      console.log("[DB] DATABASE_URL starts with:", url.substring(0, 15));
    } else {
      console.warn("[DB] NO DATABASE URL FOUND IN ANY KNOWN ENV VAR");
      // Log all keys to find where it might be
      console.log("[DB] All Env Keys:", Object.keys(process.env));
    }
  }

  // Runtime: If we have a URL, use it.
  if (url && url.trim() !== "") {
    try {
      if (isServer) console.log("[DB] Initializing standard PrismaClient...");
      const client = new PrismaClient({
        datasources: {
          db: {
            url: url,
          },
        },
      });
      (client as any)._isMock = false;
      return client;
    } catch (error) {
      if (isServer) console.error("[DB] Initialization error:", error);
      if (isBuild) return createMockProxy();
      throw error;
    }
  }

  // Fallback for build or missing config
  return createMockProxy();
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

  return new Proxy({} as PrismaClient, {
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
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
