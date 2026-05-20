import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const user = await db.user.findUnique({
      where: { email: session.user.email },
      select: { role: true, roles: true }
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    return NextResponse.json({ 
      role: user.role || "STUDENT",
      roles: user.roles || ["student"] 
    });
  } catch (error) {
    console.error("USER_ROLES_ERROR", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}
