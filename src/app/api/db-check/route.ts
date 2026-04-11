import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
  const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";

  const allEnvKeys = Object.keys(process.env);
  const dbRelatedKeys = allEnvKeys.filter(k =>
    k.toUpperCase().includes('DATABASE') ||
    k.toUpperCase().includes('POSTGRES') ||
    k.toUpperCase().includes('URL') ||
    k.toUpperCase().includes('NEON')
  );

  try {
    const isMock = (db as any)._isMock;

    let counts = {};
    let sampleData = {};

    if (!isMock) {
      const [tests, subjects, users] = await Promise.all([
        db.test.count(),
        db.subject.count(),
        db.user.count()
      ]);

      counts = { tests, subjects, users };

      // Fetch a sample test to confirm data retrieval
      const sampleTest = await db.test.findFirst({
        select: { title: true, category: true }
      });
      sampleData = { sampleTest };
    }

    return NextResponse.json({
      status: isMock ? "MOCK_MODE (FALLBACK)" : "CONNECTED",
      diagnostics: {
        database_url_configured: !!url,
        masked_url: maskedUrl,
        relevant_env_keys: dbRelatedKeys,
        phase: process.env.NEXT_PHASE || "runtime",
        node_env: process.env.NODE_ENV
      },
      counts,
      sampleData
    });
  } catch (error: any) {
    console.error("Diagnostic Route Error:", error);
    return NextResponse.json({
      status: "CONNECTION_ERROR",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      diagnostics: {
        database_url_configured: !!url,
        relevant_env_keys: dbRelatedKeys,
      }
    }, { status: 500 });
  }
}
