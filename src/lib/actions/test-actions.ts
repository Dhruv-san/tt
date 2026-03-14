"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { TestType } from "@prisma/client";

export async function createTest(formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;
    const type = formData.get("type") as TestType;
    const duration = parseInt(formData.get("duration") as string) || 0;
    const totalMarks = parseInt(formData.get("totalMarks") as string) || 0;
    const year = formData.get("year") ? parseInt(formData.get("year") as string) : null;
    const pdfUrl = formData.get("pdfUrl") as string;
    const subject = formData.get("subject") as string;
    const hasNegativeMarking = formData.get("hasNegativeMarking") === "on";
    const negativeMarkingValue = parseFloat(formData.get("negativeMarkingValue") as string) || 0.25;

    const test = await db.test.create({
      data: {
        title: title || "Untitled Test",
        description,
        category: category || "OTHERS",
        type: type || "MOCK_TEST",
        duration,
        totalMarks,
        hasNegativeMarking,
        negativeMarkingValue,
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
    return JSON.parse(JSON.stringify(test));
  } catch (error) {
    console.error("Error creating test:", error);
    throw new Error("Failed to create test");
  }
}

export async function deleteTest(id: string) {
  try {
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
  } catch (error) {
    console.error("Error deleting test:", error);
    throw new Error("Failed to delete test");
  }
}

export async function addQuestion(testId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const subject = formData.get("subject") as string;
    const options = formData.getAll("options") as string[];
    const correctOption = parseInt(formData.get("correctOption") as string) || 0;
    const explanation = formData.get("explanation") as string;
    const marks = parseInt(formData.get("marks") as string) || 1;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const topic = formData.get("topic") as string;
    const difficulty = formData.get("difficulty") as any;

    const question = await db.question.create({
      data: {
        testId,
        text: text || "Question text missing",
        subject: subject || "General",
        options: options.length > 0 ? options : ["Option 1", "Option 2", "Option 3", "Option 4"],
        correctOption,
        explanation,
        marks,
        tagSerialNumber,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        topic: topic || null,
        difficulty: difficulty || "MEDIUM",
      },
    });

    const test = await db.test.findUnique({ where: { id: testId } });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);
    if (test) {
      revalidatePath(`/tests/${test.category}`);
      if (test.subject) revalidatePath(`/subjects/${test.subject}`);
    }
    return JSON.parse(JSON.stringify(question));
  } catch (error) {
    console.error("Error adding question:", error);
    throw new Error("Failed to add question");
  }
}

export async function updateQuestion(questionId: string, testId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const subject = formData.get("subject") as string;
    const options = formData.getAll("options") as string[];
    const correctOption = parseInt(formData.get("correctOption") as string) || 0;
    const explanation = formData.get("explanation") as string;
    const marks = parseInt(formData.get("marks") as string) || 1;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const topic = formData.get("topic") as string;
    const difficulty = formData.get("difficulty") as any;

    const question = await db.question.update({
      where: { id: questionId },
      data: {
        text,
        subject: subject || "General",
        options,
        correctOption,
        explanation,
        marks,
        tagSerialNumber,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        topic: topic || null,
        difficulty: difficulty || "MEDIUM",
      },
    });

    const test = await db.test.findUnique({ where: { id: testId } });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);
    if (test) {
      revalidatePath(`/tests/${test.category}`);
      if (test.subject) revalidatePath(`/subjects/${test.subject}`);
    }
    return JSON.parse(JSON.stringify(question));
  } catch (error) {
    console.error("Error updating question:", error);
    throw new Error("Failed to update question");
  }
}

export async function deleteQuestion(questionId: string, testId: string) {
  try {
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
  } catch (error) {
    console.error("Error deleting question:", error);
    throw new Error("Failed to delete question");
  }
}

export async function bulkAddQuestions(testId: string, questions: any[]) {
  try {
    await db.question.createMany({
      data: questions.map(q => ({
        testId,
        text: q.text,
        subject: q.subject || "General",
        options: q.options,
        correctOption: parseInt(q.correctOption) || 0,
        marks: parseInt(q.marks) || 1,
        tagSerialNumber: q.tagSerialNumber || null,
        topic: q.topic || null,
        difficulty: q.difficulty || "MEDIUM",
      })),
    });

    const test = await db.test.findUnique({ where: { id: testId } });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);
    if (test) {
      revalidatePath(`/tests/${test.category}`);
      if (test.subject) revalidatePath(`/subjects/${test.subject}`);
    }
  } catch (error) {
    console.error("Error in bulk add questions:", error);
    throw new Error("Failed to bulk add questions");
  }
}

export async function submitAttempt(testId: string, userId: string, answers: Record<string, number>, durationUsed: number) {
  try {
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
          if (test.hasNegativeMarking) {
            score -= test.negativeMarkingValue;
          }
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

    // --- GAMIFICATION LOGIC ---
    const user = await db.user.findUnique({ where: { id: userId } });
    if (user) {
      // 1. XP Calculation (Score * 10 + completion bonus)
      const xpGained = (score * 10) + 50;
      const newXp = user.xp + xpGained;
      const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;

      // 2. Streak Logic
      let newCurrentStreak = user.currentStreak;
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const lastTest = user.lastTestDate ? new Date(user.lastTestDate) : null;
      if (lastTest) {
        lastTest.setHours(0, 0, 0, 0);
        const diffInDays = Math.floor((today.getTime() - lastTest.getTime()) / (1000 * 60 * 60 * 24));

        if (diffInDays === 1) {
          newCurrentStreak += 1;
        } else if (diffInDays > 1) {
          newCurrentStreak = 1; // Streak broken, restart at 1
        }
      } else {
        newCurrentStreak = 1; // First test ever
      }

      const newLongestStreak = Math.max(newCurrentStreak, user.longestStreak);

      // 3. Badge Logic (Basic implementation)
      const badges = Array.isArray(user.badges) ? [...(user.badges as any[])] : [];
      if (newCurrentStreak === 7 && !badges.includes("7-DAY-STREAK")) badges.push("7-DAY-STREAK");
      if (newLevel >= 5 && !badges.includes("LEVEL-5")) badges.push("LEVEL-5");
      if (score === test.totalMarks && !badges.includes("PERFECT-SCORE")) badges.push("PERFECT-SCORE");

      await db.user.update({
        where: { id: userId },
        data: {
          cumulativeScore: { increment: score },
          xp: newXp,
          level: newLevel,
          currentStreak: newCurrentStreak,
          longestStreak: newLongestStreak,
          lastTestDate: new Date(),
          badges: badges as any,
        },
      });
    }

    revalidatePath("/leaderboard");
    revalidatePath("/dashboard");

    return JSON.parse(JSON.stringify(attempt));
  } catch (error) {
    console.error("Error submitting attempt:", error);
    throw new Error("Failed to submit attempt");
  }
}

export async function updateTest(testId: string, formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const category = formData.get("category") as string;
    const type = formData.get("type") as TestType;
    const duration = parseInt(formData.get("duration") as string) || 0;
    const totalMarks = parseInt(formData.get("totalMarks") as string) || 0;
    const year = formData.get("year") ? parseInt(formData.get("year") as string) : null;
    const pdfUrl = formData.get("pdfUrl") as string;
    const subject = formData.get("subject") as string;
    const hasNegativeMarking = formData.get("hasNegativeMarking") === "on";
    const negativeMarkingValue = parseFloat(formData.get("negativeMarkingValue") as string) || 0.25;

    const test = await db.test.update({
      where: { id: testId },
      data: {
        title,
        description,
        category: category || "OTHERS",
        type,
        duration,
        totalMarks,
        hasNegativeMarking,
        negativeMarkingValue,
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
    return JSON.parse(JSON.stringify(test));
  } catch (error) {
    console.error("Error updating test:", error);
    throw new Error("Failed to update test details");
  }
}

export async function toggleAdminReview(questionId: string, testId: string) {
  try {
    const question = await db.question.findUnique({
      where: { id: questionId },
      select: { isAdminReviewed: true }
    });

    if (!question) throw new Error("Question not found");

    await db.question.update({
      where: { id: questionId },
      data: {
        isAdminReviewed: !question.isAdminReviewed
      }
    });

    revalidatePath(`/admin/tests/${testId}`);
    return { success: true };
  } catch (error) {
    console.error("Error toggling admin review:", error);
    throw new Error("Failed to toggle review status");
  }
}
