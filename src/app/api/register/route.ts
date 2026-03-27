import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, name, password, targetExam, customExamName, diagnosticResults } = await req.json();

    if (!email || !name || !password) {
      return new NextResponse("Missing fields", { status: 400 });
    }

    const exists = await db.user.findUnique({
      where: { email }
    });

    if (exists) {
      return new NextResponse("User already exists", { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        targetExam,
        customExamName,
      }
    });

    // If diagnostic results are provided, sync them as weaknesses
    if (diagnosticResults && diagnosticResults.weaknesses) {
      const weaknesses = diagnosticResults.weaknesses.map((w: any) => ({
        userId: user.id,
        topic: w.topic,
        priority: "HIGH",
      }));

      // Use createMany to insert weaknesses
      if (weaknesses.length > 0) {
        await db.weakness.createMany({
          data: weaknesses,
          skipDuplicates: true,
        });
      }
    }

    return NextResponse.json(user);
  } catch (error) {
    console.log("REGISTER_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
