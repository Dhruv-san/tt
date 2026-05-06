"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createBatchTest(instituteId: string, batchId: string, formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const duration = parseInt(formData.get("duration") as string);
    const totalQuestions = parseInt(formData.get("totalQuestions") as string);

    // Create a specialized test for this batch
    const test = await (db as any).test.create({
      data: {
        title,
        duration,
        totalMarks: totalQuestions, // default 1 mark per question
        category: "INSTITUTE_CUSTOM",
        type: "MOCK_TEST",
        // Logic to pick questions based on mix would go here
      }
    });

    // In a real implementation, we'd now associate this test with the batch
    // and populate it with specific questions from the mix logic.

    revalidatePath("/admin/b2b/tests");
    return { success: true, testId: test.id };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
