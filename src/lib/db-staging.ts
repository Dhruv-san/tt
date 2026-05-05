import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-neon";
import { Pool } from "@neondatabase/serverless";

const url = "postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-flat-rain-ai0nffqq-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";
const pool = new Pool({ connectionString: url });
const adapter = new PrismaPg(pool);
export const db = new PrismaClient({ adapter });
