import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL;
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const isServer = typeof window === 'undefined';

  if (isServer) {
    console.log("[DB] Initializing. Phase:", process.env.NEXT_PHASE || "runtime");
    console.log("[DB] Available Env Keys:", Object.keys(process.env).filter(k => !k.includes('SECRET') && !k.includes('PASSWORD') && !k.includes('TOKEN') && !k.includes('KEY')));
  }

  // Build-time safety: Use proxy if building or URL is completely missing
  if (!url || isBuild) {
    if (isServer) console.warn("[DB] Using Proxy Fallback (Build or Missing URL).");
    return createMockProxy();
  }

  // Runtime: Use standard PrismaClient
  try {
    if (isServer) console.log("[DB] Initializing standard PrismaClient with URL...");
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
    if (isServer) console.error("[DB] Prisma initialization error:", error);
    return createMockProxy();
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
      // Common Prisma properties
      if (prop === '$connect' || prop === '$disconnect') return async () => {};
      if (prop === '$transaction') return async (fn: any) => (typeof fn === 'function' ? fn(new Proxy({}, { get: () => mockModel })) : []);
      if (prop === '$on' || prop === '$use' || prop === '$extends') return () => ({});

      // Model access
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
