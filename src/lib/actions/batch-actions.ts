"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createBatch(instituteId: string, formData: FormData) {
  try {
    const name = formData.get("name") as string;
    const examType = formData.get("examType") as string;
    const startDate = formData.get("startDate") ? new Date(formData.get("startDate") as string) : null;
    const endDate = formData.get("endDate") ? new Date(formData.get("endDate") as string) : null;

    const batch = await (db as any).batch.create({
      data: {
        instituteId,
        name,
        examType,
        startDate,
        endDate
      }
    });

    revalidatePath("/admin/b2b");
    return { success: true, batch };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function addStudentToBatch(batchId: string, email: string) {
  try {
    // Check if user exists
    let user = await (db as any).user.findUnique({ where: { email } });

    if (!user) {
      // Create a skeleton user for the invite
      user = await (db as any).user.create({
        data: {
          email,
          role: 'STUDENT',
          name: email.split('@')[0]
        }
      });
    }

    await (db as any).batchStudent.create({
      data: {
        batchId,
        studentUserId: user.id
      }
    });

    // Increment batch strength
    await (db as any).batch.update({
      where: { id: batchId },
      data: { strength: { increment: 1 } }
    });

    revalidatePath("/admin/b2b/batches");
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getBatchDetails(batchId: string) {
  try {
    const batch = await (db as any).batch.findUnique({
      where: { id: batchId },
      include: {
        students: {
          include: {
            student: true
          }
        },
        teachers: {
          include: {
            teacher: true
          }
        }
      }
    });
    return JSON.parse(JSON.stringify(batch));
  } catch (error) {
    return null;
  }
}
