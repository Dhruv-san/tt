import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";

// Required for Neon serverless in certain environments
if (typeof window === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

declare global {
  var prisma: PrismaClient | undefined;
}

const connectionString = process.env.DATABASE_URL;

function createPrismaClient() {
  if (!connectionString) {
    console.error("❌ DATABASE_URL is missing! Please set it in your environment variables.");
    // Return a proxy that throws a helpful error when any method is called
    return new Proxy({} as PrismaClient, {
      get: (target, prop) => {
        if (prop === "then") return undefined; // Handle async/await
        return () => {
          throw new Error(
            "DATABASE_URL is missing. Please check your Render environment variables and ensure it is a valid Neon connection string."
          );
        };
      }
    });
  }

  try {
    const adapter = new PrismaNeon({ connectionString });
    return new PrismaClient({ adapter });
  } catch (error) {
    console.error("❌ Failed to initialize Prisma with Neon adapter:", error);
    throw error;
  }
}

export const db = globalThis.prisma || createPrismaClient();

if (process.env.NODE_ENV !== "production") globalThis.prisma = db;
