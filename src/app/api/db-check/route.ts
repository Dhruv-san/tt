import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const isMock = (db as any)._isMock;
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
  const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";

  try {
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

    // Comprehensive record check
    const [userCount, testCount, attemptCount] = await Promise.all([
      db.user.count(),
      db.test.count(),
      db.attempt.count()
    ]);

    return NextResponse.json({
      status: "CONNECTED",
      diagnostics: {
        masked_url: maskedUrl,
        phase: process.env.NEXT_PHASE || "runtime",
        node_env: process.env.NODE_ENV
      },
      counts: {
        users: userCount,
        tests: testCount,
        attempts: attemptCount
      }
    });
  } catch (error: any) {
    console.error("Diagnostic Route Error:", error);
    return NextResponse.json({
      status: "CONNECTION_ERROR",
      error: error.message,
      diagnostics: {
        masked_url: maskedUrl,
        node_env: process.env.NODE_ENV
      }
    }, { status: 500 });
  }
}
