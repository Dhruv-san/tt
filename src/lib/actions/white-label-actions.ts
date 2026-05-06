"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function updateBranding(instituteId: string, formData: FormData) {
  try {
    const primaryColor = formData.get("primaryColor") as string;
    const secondaryColor = formData.get("secondaryColor") as string;
    const displayName = formData.get("displayName") as string;

    await (db as any).institute.update({
      where: { id: instituteId },
      data: {
        primaryColor,
        secondaryColor,
        displayName
      }
    });

    revalidatePath("/admin/b2b/settings");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
