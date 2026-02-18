"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { ExamCategory, TestType } from "@prisma/client";
import { uploadToB2 } from "@/lib/s3";

export async function createTest(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as ExamCategory;
  const type = formData.get("type") as TestType;
  const duration = parseInt(formData.get("duration") as string);
  const totalMarks = parseInt(formData.get("totalMarks") as string);
  const pdfFile = formData.get("pdf") as File;

  let pdfUrl = null;
  if (pdfFile && pdfFile.size > 0) {
    pdfUrl = await uploadToB2(pdfFile, "papers");
  }

  const test = await db.test.create({
    data: {
      title,
      description,
      category,
      type,
      duration,
      totalMarks,
      pdfUrl,
    },
  });

  revalidatePath("/admin");
  return test;
}

export async function addQuestion(testId: string, formData: FormData) {
  const text = formData.get("text") as string;
  const options = formData.getAll("options") as string[];
  const correctOption = parseInt(formData.get("correctOption") as string);
  const explanation = formData.get("explanation") as string;
  const marks = parseInt(formData.get("marks") as string);
  const imageFile = formData.get("image") as File;

  let imageUrl = null;
  if (imageFile && imageFile.size > 0) {
    imageUrl = await uploadToB2(imageFile, "diagrams");
  }

  await db.question.create({
    data: {
      testId,
      text,
      options,
      correctOption,
      explanation,
      marks,
      imageUrl,
    },
  });

  revalidatePath(`/admin/tests/${testId}`);
}

export async function submitAttempt(testId: string, userId: string, answers: Record<string, number>, durationUsed: number) {
  const test = await db.test.findUnique({
    where: { id: testId },
    include: { questions: true },
  });

  if (!test) throw new Error("Test not found");

  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;

  test.questions.forEach((q) => {
    const userAnswer = answers[q.id];
    if (userAnswer !== undefined) {
      if (userAnswer === q.correctOption) {
        score += q.marks;
        correctCount++;
      } else {
        score -= q.negativeMarks;
        incorrectCount++;
      }
    }
  });

  const attempt = await db.attempt.create({
    data: {
      testId,
      userId,
      score,
      correctCount,
      incorrectCount,
      timeTaken: durationUsed,
      answers: answers as any,
      completed: true,
      endedAt: new Date(),
    },
  });

  // Update cumulative score
  await db.user.update({
    where: { id: userId },
    data: {
      cumulativeScore: {
        increment: score,
      },
    },
  });

  return attempt;
}
