import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  console.log("[DB] Initializing PrismaClient with standard connection pooling...");
  return new PrismaClient({
    log: ["error"],
    datasources: {
      db: {
        url: process.env.DATABASE_URL
      }
    }
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
