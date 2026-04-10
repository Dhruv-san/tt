import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const url = process.env.DATABASE_URL || "";
  const maskedUrl = url ? url.substring(0, 15) + "..." + url.substring(url.length - 5) : "NOT SET";

  const envKeys = Object.keys(process.env).filter(k =>
    k.toUpperCase().includes('DATABASE') ||
    k.toUpperCase().includes('POSTGRES') ||
    k.toUpperCase().includes('URL')
  );

  try {
    const isMock = (db as any)._isMock;

    let counts = {};
    if (!isMock) {
      counts = {
        tests: await db.test.count(),
        users: await db.user.count(),
        subjects: await db.subject.count(),
      };
    }

    return NextResponse.json({
      status: isMock ? "MOCK_MODE" : "CONNECTED",
      database_url_env_present: !!url,
      masked_url: maskedUrl,
      env_keys_found: envKeys,
      counts: counts,
      phase: process.env.NEXT_PHASE || "runtime"
    });
  } catch (error: any) {
    return NextResponse.json({
      status: "ERROR",
      error: error.message,
      database_url_env_present: !!url,
      masked_url: maskedUrl,
      env_keys_found: envKeys,
    }, { status: 500 });
  }
}
