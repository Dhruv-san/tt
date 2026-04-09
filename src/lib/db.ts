import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const connectionString = process.env.DATABASE_URL;
  const isBuildTime = process.env.NEXT_PHASE === 'phase-production-build' || !connectionString;

  if (isBuildTime && !connectionString) {
    console.warn("⚠️ DATABASE_URL is not defined. Using build-time proxy for Prisma.");
    return new Proxy({} as PrismaClient, {
      get: (target, prop) => {
        if (prop === "then") return undefined;
        // Basic mock for common models to prevent build crashes during static generation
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
        };

        if (typeof prop === 'string' && /^[a-z]/.test(prop)) {
           return mockModel;
        }

        return async () => {
          console.warn(`Prisma proxy called for: ${String(prop)} during build.`);
          return null;
        };
      },
    });
  }

  return new PrismaClient();
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
