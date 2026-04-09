import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;

  // Return standard client if we have a connection string
  if (connectionString) {
    try {
      return new PrismaClient();
    } catch (e) {
      console.error("Failed to initialize PrismaClient:", e);
    }
  }

  // Fallback Proxy for Build-time or missing DB config
  console.warn("⚠️ DATABASE_URL is missing or invalid. Using build-time proxy for Prisma.");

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
    _count: {
       select: async () => ({}),
    }
  };

  return new Proxy({} as PrismaClient, {
    get: (target, prop) => {
      if (prop === "then") return undefined;

      // Handle model access (e.g., db.user, db.test)
      if (typeof prop === 'string' && /^[a-z]/.test(prop)) {
         return mockModel;
      }

      // Handle specific prisma client properties
      if (prop === '$connect' || prop === '$disconnect') {
        return async () => {};
      }

      if (prop === '$transaction') {
        return async (fn: any) => {
          if (typeof fn === 'function') return fn(new Proxy({}, { get: () => mockModel }));
          return [];
        };
      }

      if (prop === '$on' || prop === '$use' || prop === '$extends') {
        return () => ({});
      }

      return undefined;
    },
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
