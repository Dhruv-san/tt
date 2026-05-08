import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig, Pool } from "@neondatabase/serverless";
import ws from "ws";

const url = "postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-flat-rain-ai0nffqq-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const isServer = typeof window === 'undefined';
if (isServer) {
  neonConfig.webSocketConstructor = ws;
}

const pool = new Pool({ connectionString: url });
const adapter = new PrismaNeon(pool);
export const db = new PrismaClient({
  adapter,
  datasources: { db: { url } }
});
