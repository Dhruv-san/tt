import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";

if (typeof window === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-dawn-grass-ai6d7ev1-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const createPrismaClient = () => {
  try {
    console.log("🔌 Initializing SCOREVAULT Database Connection...");
    const pool = new Pool({ connectionString, webSocketConstructor: ws });
    const adapter = new PrismaNeon(pool);
    const client = new PrismaClient({ adapter: adapter as any });

    (client as any)._isMock = false;
    (client as any)._connectionType = "NEON_ADAPTER";

    return client;
  } catch (error) {
    console.error("❌ Database Connection Error:", error);
    return createMockClient();
  }
};

function createMockClient() {
  return new Proxy({ _isMock: true, _connectionType: "MOCK" } as any, {
    get: (target, prop) => {
      if (prop === "then") return undefined;
      if (prop === "_isMock") return true;
      if (prop === "_connectionType") return "MOCK";
      if (prop === "$transaction") return async (val: any) => typeof val === 'function' ? val(target) : val;
      if (prop === "$connect" || prop === "$disconnect") return async () => {};

      return new Proxy({}, {
        get: (modelTarget, modelProp) => async () => {
          const p = String(modelProp);
          if (p === "count") return 0;
          if (p === "findMany") return [];
          return null;
        }
      });
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: any;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
