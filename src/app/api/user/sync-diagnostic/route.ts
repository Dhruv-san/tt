import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { weaknesses } = await req.json();

    if (weaknesses && Array.isArray(weaknesses)) {
      const user = await db.user.findUnique({
        where: { email: session.user.email }
      });

      if (!user) {
        return new NextResponse("User not found", { status: 404 });
      }

      const weaknessData = weaknesses.map((w: any) => ({
        userId: user.id,
        topic: w.topic,
        priority: "HIGH",
      }));

      if (weaknessData.length > 0) {
        await db.weakness.createMany({
          data: weaknessData,
          skipDuplicates: true,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.log("SYNC_DIAGNOSTIC_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
