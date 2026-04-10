import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const isMock = (db as any)._isMock;
    const userCount = await db.user.count();
    const testCount = await db.test.count();

    return NextResponse.json({
      status: "connected",
      database: isMock ? "MOCK_FALLBACK" : "LIVE_NEON",
      stats: {
        users: userCount,
        tests: testCount
      },
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    return NextResponse.json({
      status: "error",
      message: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
