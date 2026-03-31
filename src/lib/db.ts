import { PrismaClient } from "@prisma/client";

const createPrismaClient = () => {
  const url = process.env.DATABASE_URL;

  if (!url) {
    console.warn("[DB] WARNING: DATABASE_URL is not set. Using default from schema or environment.");
    return new PrismaClient({
      log: ["error"],
    });
  }

  console.log("[DB] Initializing PrismaClient with standard connection pooling...");
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    datasources: {
      db: {
        url: url
      }
    }
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
