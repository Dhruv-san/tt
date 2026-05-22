import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, name, password } = await req.json();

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
        role: "STUDENT",
        roles: ["student"],
      }
    });

    return NextResponse.json(user);
  } catch (error) {
    console.log("REGISTER_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
