import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  try {
    const { studentEmail, instituteId } = await req.json();

    const parent = await (db as any).user.findUnique({
      where: { email: session.user.email }
    });

    const student = await (db as any).user.findUnique({
      where: { email: studentEmail }
    });

    if (!student) {
      return new NextResponse("Student not found", { status: 404 });
    }

    // Link parent to student
    await (db as any).parentAccount.create({
      data: {
        parentUserId: parent.id,
        studentUserId: student.id,
        instituteId,
        verified: false,
      }
    });

    // Update parent roles
    const currentRoles = (parent.roles as string[]) || ["student"];
    if (!currentRoles.includes("parent")) {
      currentRoles.push("parent");
    }

    await (db as any).user.update({
      where: { id: parent.id },
      data: { 
        roles: currentRoles,
        role: "PARENT"
      }
    });

    return NextResponse.json({ message: "Student linked successfully. Waiting for verification." });
  } catch (error: any) {
    console.error("PARENT_LINK_ERROR", error);
    if (error.code === 'P2002') {
      return new NextResponse("Relation already exists", { status: 400 });
    }
    return new NextResponse("Internal Error", { status: 500 });
  }
}
