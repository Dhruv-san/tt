"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { Role, TestType, Difficulty } from "@prisma/client";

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
    throw new Error("Failed to create test.");
  }
}

export async function updateTest(id: string, formData: FormData) {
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
      where: { id },
      data: {
        title,
        description,
        category,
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
    revalidatePath(`/admin/tests/${id}`);
    revalidatePath("/tests");
    revalidatePath(`/tests/${category}`);
    return JSON.parse(JSON.stringify(test));
  } catch (error) {
    console.error("Error updating test:", error);
    throw new Error("Failed to update test");
  }
}

export async function deleteTest(id: string) {
  try {
    await db.test.delete({
      where: { id },
    });

    revalidatePath("/admin");
    revalidatePath("/tests");
    revalidatePath("/pyqs");
    return { success: true };
  } catch (error) {
    console.error("Error deleting test:", error);
    throw new Error("Failed to delete test");
  }
}

export async function addQuestion(testId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const options = formData.getAll("options") as string[];
    const correctOption = parseInt(formData.get("correctOption") as string);
    const explanation = formData.get("explanation") as string;
    const marks = parseInt(formData.get("marks") as string) || 1;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const subject = formData.get("subject") as string || "General";
    const topic = formData.get("topic") as string;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;

    const question = await db.question.create({
      data: {
        testId,
        text,
        options,
        correctOption,
        explanation,
        marks,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        subject,
        topic: topic || null,
        tagSerialNumber: tagSerialNumber || null,
      },
    });

    revalidatePath(`/admin/tests/${testId}`);
    return JSON.parse(JSON.stringify(question));
  } catch (error) {
    console.error("Error adding question:", error);
    throw new Error("Failed to add question");
  }
}

export async function updateQuestion(id: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const options = formData.getAll("options") as string[];
    const correctOption = parseInt(formData.get("correctOption") as string);
    const explanation = formData.get("explanation") as string;
    const marks = parseInt(formData.get("marks") as string) || 1;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const subject = formData.get("subject") as string;
    const topic = formData.get("topic") as string;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;

    const question = await db.question.update({
      where: { id },
      data: {
        text,
        options,
        correctOption,
        explanation,
        marks,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        subject,
        topic: topic || null,
        tagSerialNumber: tagSerialNumber || null,
      },
    });

    revalidatePath(`/admin/tests/${question.testId}`);
    return JSON.parse(JSON.stringify(question));
  } catch (error) {
    console.error("Error updating question:", error);
    throw new Error("Failed to update question");
  }
}

export async function bulkUpdateQuestions(testId: string, topic: string, tagSerialNumber: string) {
  try {
    await db.question.updateMany({
      where: { testId },
      data: {
        topic: topic || undefined,
        tagSerialNumber: tagSerialNumber || undefined
      }
    });

    revalidatePath(`/admin/tests/${testId}`);
    return { success: true };
  } catch (error) {
    console.error("Bulk update failed:", error);
    throw new Error("Failed to update questions in bulk");
  }
}

export async function deleteQuestion(id: string, testId: string) {
  try {
    await db.question.delete({
      where: { id },
    });

    revalidatePath(`/admin/tests/${testId}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting question:", error);
    throw new Error("Failed to delete question");
  }
}

export async function submitAttempt(testId: string, userId: string | null, answers: Record<string, number>, durationUsed: number) {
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
            score -= (q.marks * test.negativeMarkingValue);
          }
          incorrectCount++;
        }
      }
    });

    if (userId) {
      await db.$transaction(async (tx) => {
        // Create attempt
        await tx.attempt.create({
          data: {
            userId,
            testId,
            score,
            correctCount,
            incorrectCount,
            timeTaken: durationUsed,
            answers: JSON.parse(JSON.stringify(answers)),
            completed: true,
          },
        });

        // XP Calculation: 10 XP per correct answer, 5 XP for finishing
        const xpGained = (correctCount * 10) + 5;

        // Update user: Score, XP, and Streaks
        const user = await tx.user.findUnique({ where: { id: userId } });
        if (user) {
          const now = new Date();
          const lastDate = user.lastTestDate ? new Date(user.lastTestDate) : null;
          let newStreak = user.currentStreak;

          if (!lastDate) {
            newStreak = 1;
          } else {
            const diffTime = Math.abs(now.getTime() - lastDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
              newStreak += 1;
            } else if (diffDays > 1) {
              newStreak = 1;
            }
          }

          const newLongestStreak = Math.max(newStreak, user.longestStreak);
          const newTotalXp = user.xp + xpGained;
          const newLevel = Math.floor(Math.sqrt(newTotalXp / 100)) + 1;

          await tx.user.update({
            where: { id: userId },
            data: {
              cumulativeScore: { increment: score },
              xp: newTotalXp,
              level: newLevel,
              currentStreak: newStreak,
              longestStreak: newLongestStreak,
              lastTestDate: now,
            },
          });
        }
      });

      revalidatePath("/leaderboard");
      revalidatePath("/dashboard");
    }

    return { score, correctCount, incorrectCount };
  } catch (error) {
    console.error("Submission error:", error);
    throw new Error("Failed to submit test attempt");
  }
}

export async function bulkAddQuestions(testId: string, questions: any[]) {
  try {
    const formattedQuestions = questions.map(q => ({
      ...q,
      testId,
      options: Array.isArray(q.options) ? q.options : [],
      marks: q.marks || 1,
      subject: q.subject || "General"
    }));

    await db.question.createMany({
      data: formattedQuestions
    });

    revalidatePath(`/admin/tests/${testId}`);
    return { success: true };
  } catch (error) {
    console.error("Bulk add failed:", error);
    throw new Error("Failed to add questions in bulk");
  }
}

export async function toggleAdminReview(id: string, isAdminReviewed: boolean) {
  try {
    const question = await db.question.update({
      where: { id },
      data: { isAdminReviewed }
    });

    revalidatePath(`/admin/tests/${question.testId}`);
    return JSON.parse(JSON.stringify(question));
  } catch (error) {
    console.error("Toggle review failed:", error);
    throw new Error("Failed to toggle review status");
  }
}

export async function getTopicPractice(topicOrTag: string) {
  try {
    const questions = await db.question.findMany({
      where: {
        OR: [
          { topic: { equals: topicOrTag, mode: 'insensitive' } },
          { tagSerialNumber: { equals: topicOrTag, mode: 'insensitive' } },
          { subject: { equals: topicOrTag, mode: 'insensitive' } }
        ]
      },
      take: 50, // Get a pool to randomize from
    });

    // Randomize and take 15
    const randomized = questions
      .sort(() => 0.5 - Math.random())
      .slice(0, 15);

    return JSON.parse(JSON.stringify(randomized));
  } catch (error) {
    console.error("Error fetching topic practice:", error);
    throw new Error("Failed to fetch practice questions");
  }
}
