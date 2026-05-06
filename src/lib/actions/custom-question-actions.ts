"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function createCustomQuestion(instituteId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const options = formData.getAll("options") as string[];
    const correctOption = parseInt(formData.get("correctOption") as string);
    const subject = formData.get("subject") as string;
    const topic = formData.get("topic") as string;
    const difficulty = formData.get("difficulty") as string;

    const question = await (db as any).customQuestion.create({
      data: {
        instituteId,
        questionText: text,
        optionA: options[0],
        optionB: options[1],
        optionC: options[2],
        optionD: options[3],
        correctOption,
        subject,
        topic,
        difficultyLevel: difficulty
      }
    });

    revalidatePath("/admin/b2b/questions");
    return { success: true, question };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getCustomQuestions(instituteId: string) {
  try {
    const questions = await (db as any).customQuestion.findMany({
      where: { instituteId },
      orderBy: { createdAt: 'desc' }
    });
    return JSON.parse(JSON.stringify(questions));
  } catch (error) {
    return [];
  }
}
