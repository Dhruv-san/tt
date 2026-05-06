"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export async function createInstitute(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) throw new Error("Unauthorized");

    const userId = (session.user as any).id;
    const name = formData.get("name") as string;
    const subdomain = formData.get("subdomain") as string;
    const contactEmail = formData.get("email") as string;

    const institute = await (db as any).institute.create({
      data: {
        displayName: name,
        subdomain: subdomain.toLowerCase(),
        contactEmail,
        ownerUserId: userId,
        members: {
          create: {
            userId,
            role: 'owner'
          }
        }
      }
    });

    // Update user's primary institute
    await (db as any).user.update({
      where: { id: userId },
      data: {
        primaryInstituteId: institute.id,
        role: 'INSTITUTE_OWNER'
      }
    });

    revalidatePath("/admin/b2b");
    return { success: true, institute };
  } catch (error: any) {
    console.error("[B2B] Create Institute Error:", error.message);
    return { success: false, error: error.message };
  }
}

export async function getInstituteData(id: string) {
  try {
    const institute = await (db as any).institute.findUnique({
      where: { id },
      include: {
        batches: true,
        members: {
          include: {
            user: true
          }
        }
      }
    });
    return JSON.parse(JSON.stringify(institute));
  } catch (error) {
    return null;
  }
}
