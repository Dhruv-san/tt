import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const isMock = (db as any)._isMock;
    const connectionType = (db as any)._connectionType;
    const url = process.env.DATABASE_URL || "MISSING";

    let stats = { users: 0, tests: 0 };
    let errorInfo = null;

    try {
      stats.users = await db.user.count();
      stats.tests = await db.test.count();
    } catch (e: any) {
      errorInfo = e.message;
    }

    return NextResponse.json({
      status: errorInfo ? "partial_error" : "connected",
      database: isMock ? "MOCK" : "LIVE",
      connectionType,
      urlPrefix: url.substring(0, 10) + "...",
      urlLength: url.length,
      stats,
      error: errorInfo,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return NextResponse.json({
      status: "fatal_error",
      message: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
