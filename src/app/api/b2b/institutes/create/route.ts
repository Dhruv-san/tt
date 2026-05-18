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
    const {
      instituteName,
      contactEmail,
      contactPhone,
      subdomain,
      logoUrl,
      primaryColor,
      secondaryColor,
      batchName,
      examType,
      startDate,
      endDate
    } = await req.json();

    const user = await (db as any).user.findUnique({
      where: { email: session.user.email }
    });

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Use a transaction to create institute and batch
    const result = await (db as any).$transaction(async (tx: any) => {
      // 1. Create the Institute
      const institute = await tx.institute.create({
        data: {
          subdomain,
          displayName: instituteName,
          ownerUserId: user.id,
          logoUrl,
          primaryColor,
          secondaryColor,
          contactEmail,
          contactPhone,
          subscriptionStatus: "active",
        }
      });

      // 2. Add user as institute owner in members table
      await tx.instituteMember.create({
        data: {
          instituteId: institute.id,
          userId: user.id,
          role: "owner"
        }
      });

      // 3. Update user roles and primary institute
      const currentRoles = (user.roles as string[]) || ["student"];
      if (!currentRoles.includes("institute_owner")) {
        currentRoles.push("institute_owner");
      }

      await tx.user.update({
        where: { id: user.id },
        data: {
          roles: currentRoles,
          role: "INSTITUTE_OWNER",
          primaryInstituteId: institute.id
        }
      });

      // 4. Create first batch if provided
      if (batchName) {
        await tx.batch.create({
          data: {
            instituteId: institute.id,
            name: batchName,
            examType: examType || "general",
            startDate: startDate ? new Date(startDate) : null,
            endDate: endDate ? new Date(endDate) : null,
            createdBy: user.id
          }
        });
      }

      return institute;
    });

    return NextResponse.json({
      instituteId: result.id,
      subdomain: result.subdomain
    });
  } catch (error: any) {
    console.error("INSTITUTE_CREATE_ERROR", error);
    if (error.code === 'P2002') {
      return new NextResponse("Subdomain already exists", { status: 400 });
    }
    return new NextResponse("Internal Error", { status: 500 });
  }
}
