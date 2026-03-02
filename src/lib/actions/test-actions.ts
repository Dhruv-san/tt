"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { TestType } from "@prisma/client";

export async function createTest(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const type = formData.get("type") as TestType;
  const duration = parseInt(formData.get("duration") as string);
  const totalMarks = parseInt(formData.get("totalMarks") as string);
  const year = formData.get("year") ? parseInt(formData.get("year") as string) : null;
  const pdfUrl = formData.get("pdfUrl") as string;
  const subject = formData.get("subject") as string;

  const test = await db.test.create({
    data: {
      title,
      description,
      category: category || "OTHERS",
      type,
      duration,
      totalMarks,
      year,
      pdfUrl: pdfUrl || null,
      subject: subject || null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/tests");
  revalidatePath("/pyqs");
  revalidatePath(`/tests/${category}`);
  if (subject) revalidatePath(`/subjects/${subject}`);
  return test;
}

export async function deleteTest(id: string) {
  const test = await db.test.findUnique({ where: { id } });
  await db.test.delete({
    where: { id }
  });
  revalidatePath("/admin");
  revalidatePath("/tests");
  revalidatePath("/pyqs");
  if (test) {
    revalidatePath(`/tests/${test.category}`);
    if (test.subject) revalidatePath(`/subjects/${test.subject}`);
  }
}

export async function addQuestion(testId: string, formData: FormData) {
  const text = formData.get("text") as string;
  const subject = formData.get("subject") as string;
  const options = formData.getAll("options") as string[];
  const correctOption = parseInt(formData.get("correctOption") as string);
  const explanation = formData.get("explanation") as string;
  const marks = parseInt(formData.get("marks") as string);
  const imageUrl = formData.get("imageUrl") as string;

  await db.question.create({
    data: {
      testId,
      text,
      subject: subject || "General",
      options,
      correctOption,
      explanation,
      marks,
      imageUrl: imageUrl || null,
    },
  });

  const test = await db.test.findUnique({ where: { id: testId } });

  revalidatePath(`/admin/tests/${testId}`);
  revalidatePath(`/tests/paper/${testId}`);
  if (test) {
    revalidatePath(`/tests/${test.category}`);
    if (test.subject) revalidatePath(`/subjects/${test.subject}`);
  }
}

export async function updateQuestion(questionId: string, testId: string, formData: FormData) {
  const text = formData.get("text") as string;
  const subject = formData.get("subject") as string;
  const options = formData.getAll("options") as string[];
  const correctOption = parseInt(formData.get("correctOption") as string);
  const explanation = formData.get("explanation") as string;
  const marks = parseInt(formData.get("marks") as string);
  const imageUrl = formData.get("imageUrl") as string;

  await db.question.update({
    where: { id: questionId },
    data: {
      text,
      subject: subject || "General",
      options,
      correctOption,
      explanation,
      marks,
      imageUrl: imageUrl || null,
    },
  });

  const test = await db.test.findUnique({ where: { id: testId } });

  revalidatePath(`/admin/tests/${testId}`);
  revalidatePath(`/tests/paper/${testId}`);
  if (test) {
    revalidatePath(`/tests/${test.category}`);
    if (test.subject) revalidatePath(`/subjects/${test.subject}`);
  }
}

export async function deleteQuestion(questionId: string, testId: string) {
  await db.question.delete({
    where: { id: questionId }
  });

  const test = await db.test.findUnique({ where: { id: testId } });

  revalidatePath(`/admin/tests/${testId}`);
  revalidatePath(`/tests/paper/${testId}`);
  if (test) {
    revalidatePath(`/tests/${test.category}`);
    if (test.subject) revalidatePath(`/subjects/${test.subject}`);
  }
}


export async function bulkAddQuestions(testId: string, questions: any[]) {
  await db.question.createMany({
    data: questions.map(q => ({
      testId,
      text: q.text,
      subject: q.subject || "General",
      options: q.options,
      correctOption: q.correctOption,
      marks: q.marks,
    })),
  });

  const test = await db.test.findUnique({ where: { id: testId } });

  revalidatePath(`/admin/tests/${testId}`);
  revalidatePath(`/tests/paper/${testId}`);
  if (test) {
    revalidatePath(`/tests/${test.category}`);
    if (test.subject) revalidatePath(`/subjects/${test.subject}`);
  }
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

  revalidatePath("/leaderboard");
  revalidatePath("/dashboard");

  return attempt;
}

export async function updateTest(testId: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const category = formData.get("category") as string;
  const type = formData.get("type") as TestType;
  const duration = parseInt(formData.get("duration") as string);
  const totalMarks = parseInt(formData.get("totalMarks") as string);
  const year = formData.get("year") ? parseInt(formData.get("year") as string) : null;
  const pdfUrl = formData.get("pdfUrl") as string;
  const subject = formData.get("subject") as string;

  const test = await db.test.update({
    where: { id: testId },
    data: {
      title,
      description,
      category: category || "OTHERS",
      type,
      duration,
      totalMarks,
      year,
      pdfUrl: pdfUrl || null,
      subject: subject || null,
    },
  });

  revalidatePath("/admin");
  revalidatePath(`/admin/tests/${testId}`);
  revalidatePath("/tests");
  revalidatePath("/pyqs");
  revalidatePath(`/tests/${category}`);
  if (subject) revalidatePath(`/subjects/${subject}`);
  return test;
}
