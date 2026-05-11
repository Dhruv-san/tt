import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
  const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";

  try {
    const isMock = (db as any)._isMock;
    const env = process.env.NODE_ENV;

    let counts: any = {};
    let errorDetail = null;

    if (!isMock) {
      try {
        // Attempt a simple query to verify connection
        const [users, tests] = await Promise.all([
          (db as any).user.count(),
          (db as any).test.count()
        ]);
        counts = { users, tests };
      } catch (err: any) {
        console.error("[DB-CHECK] Connection test failed:", err);
        errorDetail = {
          message: err.message,
          code: err.code,
          meta: err.meta,
          stack: env === 'development' ? err.stack : undefined
        };
      }
    }

    return NextResponse.json({
      status: isMock ? "MOCK_MODE (FALLBACK)" : (errorDetail ? "CONNECTION_FAILED" : "CONNECTED"),
      diagnostics: {
        database_url_configured: !!url,
        masked_url: maskedUrl,
        node_env: env,
        is_mock: isMock
      },
      counts,
      error: errorDetail
    }, { status: errorDetail ? 500 : 200 });
  } catch (error: any) {
    return NextResponse.json({
      status: "DIAGNOSTIC_CRASH",
      error: error.message,
    }, { status: 500 });
  }
}
