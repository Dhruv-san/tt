import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const connectionString = process.env.DATABASE_URL || "";
  const maskedUrl = connectionString ? connectionString.substring(0, 15) + "..." : "NOT SET";

  try {
    const isMock = (db as any)._isMock || db.constructor.name === 'Object';

    if (isMock) {
      return NextResponse.json({
        status: "mock_fallback",
        message: "Application is using MOCK fallback. No real database connection.",
        db_url_configured: !!connectionString,
        db_url_preview: maskedUrl
      });
    }

    const [testCount, userCount, subjectCount, questionCount] = await Promise.all([
      db.test.count(),
      db.user.count(),
      db.subject.count(),
      db.question.count()
    ]);

    return NextResponse.json({
      status: "online",
      db_url_preview: maskedUrl,
      counts: {
        tests: testCount,
        users: userCount,
        subjects: subjectCount,
        questions: questionCount
      }
    });
  } catch (error: any) {
    console.error("DB Check Failed:", error);
    return NextResponse.json({
      status: "error",
      error: error.message,
      db_url_preview: maskedUrl
    }, { status: 500 });
  }
}
