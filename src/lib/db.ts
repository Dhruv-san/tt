import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

declare global {
  var prisma: PrismaClient | undefined;
}

const connectionString = process.env.DATABASE_URL;

function isValidUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "postgres:" || parsed.protocol === "postgresql:";
  } catch (e) {
    return false;
  }
}

function createPrismaClient() {
  if (!connectionString) {
    console.error("❌ DATABASE_URL is missing!");
    return createErrorProxy("DATABASE_URL is missing. Please set it in Render Environment Variables.");
  }

  if (!isValidUrl(connectionString)) {
    console.error("❌ DATABASE_URL is invalid:", connectionString);
    return createErrorProxy("DATABASE_URL is invalid. It should start with postgresql:// or postgres://");
  }

  try {
    // Required for Neon serverless in Node.js
    if (typeof window === "undefined") {
      neonConfig.webSocketConstructor = ws;
    }

    const adapter = new PrismaNeon({ connectionString });
    return new PrismaClient({ adapter });
  } catch (error) {
    console.error("❌ Failed to initialize Prisma with Neon adapter:", error);
    // If adapter fails, try falling back to standard client (might work in some environments)
    try {
      return new PrismaClient();
    } catch (e) {
      return createErrorProxy("Failed to connect to database. Please check your connection string.");
    }
  }
}

function createErrorProxy(message: string) {
  return new Proxy({} as PrismaClient, {
    get: (target, prop) => {
      if (prop === "then") return undefined;
      return (...args: any[]) => {
        throw new Error(message);
      };
    }
  });
}

export const db = globalThis.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalThis.prisma = db;
