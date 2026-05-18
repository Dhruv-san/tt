import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
    const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";
    const isMock = (db as any)._isMock;

    if (isMock) {
      return NextResponse.json({
        status: "MOCK_MODE (FALLBACK)",
        diagnostics: {
          masked_url: maskedUrl,
          phase: process.env.NEXT_PHASE || "runtime",
          node_env: process.env.NODE_ENV
        }
      });
    }

    // Use try/catch for each diagnostic to avoid total failure
    let userColumns = [];
    let testColumns = [];
    let counts = { users: 0, tests: 0, attempts: 0 };

    try {
      userColumns = await db.$queryRaw`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'User'`;
    } catch (e) {
      console.error("DB Check UserColumns Error:", e);
    }

    try {
      testColumns = await db.$queryRaw`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'Test'`;
    } catch (e) {
      console.error("DB Check TestColumns Error:", e);
    }

    try {
      const [u, t, a] = await Promise.all([
        db.user.count(),
        db.test.count(),
        db.attempt.count()
      ]);
      counts = { users: u, tests: t, attempts: a };
    } catch (e) {
      console.error("DB Check Counts Error:", e);
    }

    // Safely serialize the response (handle BigInt etc)
    const result = JSON.parse(JSON.stringify({
      status: "CONNECTED",
      diagnostics: {
        masked_url: maskedUrl,
        phase: process.env.NEXT_PHASE || "runtime",
        node_env: process.env.NODE_ENV,
        userColumns,
        testColumns
      },
      counts
    }));

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Diagnostic Route Critical Error:", error);
    return NextResponse.json({
      status: "CONNECTION_ERROR",
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
