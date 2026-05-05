import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL || "";
  const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";

  try {
    const isMock = (db as any)._isMock;

    let counts = {};
    if (!isMock) {
      const [tests, subjects, users] = await Promise.all([
        (db as any).test.count(),
        (db as any).subject.count(),
        (db as any).user.count()
      ]);
      counts = { tests, subjects, users };
    }

    return NextResponse.json({
      status: isMock ? "MOCK_MODE (FALLBACK)" : "CONNECTED",
      diagnostics: {
        database_url_configured: !!url,
        masked_url: maskedUrl,
      },
      counts
    });
  } catch (error: any) {
    return NextResponse.json({
      status: "CONNECTION_ERROR",
      error: error.message,
    }, { status: 500 });
  }
}
