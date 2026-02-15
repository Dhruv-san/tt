import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neon } from "@neondatabase/serverless";

declare global {
  var prisma: PrismaClient | undefined;
}

const connectionString = process.env.DATABASE_URL!;

let db: PrismaClient;

if (process.env.NODE_ENV === "production") {
  const adapter = new PrismaNeon({ connectionString });
  db = new PrismaClient({ adapter });
} else {
  if (!globalThis.prisma) {
    const adapter = new PrismaNeon({ connectionString });
    globalThis.prisma = new PrismaClient({ adapter });
  }
  db = globalThis.prisma;
}

export { db };
