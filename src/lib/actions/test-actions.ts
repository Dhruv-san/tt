"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { TestType, QuestionType } from "@prisma/client";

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
    revalidatePath(`/tests/${category}`);
    if (subject) revalidatePath(`/subjects/${subject}`);

    return { success: true, id: test.id };
  } catch (error) {
    console.error("Error creating test:", error);
    throw new Error("Failed to create test");
  }
}

export async function deleteTest(id: string) {
  try {
    const test = await db.test.findUnique({ where: { id } });
    await db.test.delete({
      where: { id },
    });

    revalidatePath("/admin");
    if (test) {
      revalidatePath(`/tests/${test.category}`);
      if (test.subject) revalidatePath(`/subjects/${test.subject}`);
    }
    return { success: true };
  } catch (error) {
    console.error("Error deleting test:", error);
    throw new Error("Failed to delete test");
  }
}

export async function addQuestion(testId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const explanation = formData.get("explanation") as string;
    const correctOption = parseInt(formData.get("correctOption") as string);
    const marks = parseInt(formData.get("marks") as string) || 1;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;
    const subject = formData.get("subject") as string;
    const topic = formData.get("topic") as string;
    const type = formData.get("type") as QuestionType;

    const options = formData.getAll("options").map(opt => opt.toString());

    const question = await db.question.create({
      data: {
        testId,
        text,
        options,
        correctOption,
        explanation: explanation || null,
        marks,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        tagSerialNumber: tagSerialNumber || null,
        subject: subject || null,
        topic: topic || null,
        type: type || "CONCEPTUAL",
      },
    });

    const test = await db.test.findUnique({ where: { id: testId } });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);
    if (test) {
      revalidatePath(`/tests/${test.category}`);
      if (test.subject) revalidatePath(`/subjects/${test.subject}`);
    }
    return { success: true, id: question.id };
  } catch (error) {
    console.error("Error adding question:", error);
    throw new Error("Failed to add question");
  }
}

export async function updateQuestion(questionId: string, testId: string, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const explanation = formData.get("explanation") as string;
    const correctOption = parseInt(formData.get("correctOption") as string);
    const marks = parseInt(formData.get("marks") as string) || 1;
    const imageUrl = formData.get("imageUrl") as string;
    const diagramSvg = formData.get("diagramSvg") as string;
    const tagSerialNumber = formData.get("tagSerialNumber") as string;
    const subject = formData.get("subject") as string;
    const topic = formData.get("topic") as string;
    const type = formData.get("type") as QuestionType;

    const options = formData.getAll("options").map(opt => opt.toString());

    const question = await db.question.update({
      where: { id: questionId },
      data: {
        text,
        options,
        correctOption,
        explanation: explanation || null,
        marks,
        imageUrl: imageUrl || null,
        diagramSvg: diagramSvg || null,
        tagSerialNumber: tagSerialNumber || null,
        subject: subject || null,
        topic: topic || null,
        type: type || "CONCEPTUAL",
      },
    });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);

    return { success: true };
  } catch (error) {
    console.error("Error updating question:", error);
    throw new Error("Failed to update question");
  }
}

export async function deleteQuestion(id: string, testId: string) {
  try {
    await db.question.delete({
      where: { id },
    });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);

    return { success: true };
  } catch (error) {
    console.error("Error deleting question:", error);
    throw new Error("Failed to delete question");
  }
}

export async function bulkAddQuestions(testId: string, questions: any[]) {
  try {
    const questionsData = questions.map((q) => ({
      testId,
      text: q.text,
      options: q.options,
      correctOption: q.correctOption,
      marks: q.marks || 1,
      explanation: q.explanation || null,
      tagSerialNumber: q.tagSerialNumber || null,
      subject: q.subject || null,
      topic: q.topic || null,
    }));

    await db.question.createMany({
      data: questionsData,
    });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);

    return { success: true };
  } catch (error) {
    console.error("Error in bulk add questions:", error);
    throw new Error("Failed to bulk add questions");
  }
}

export async function submitAttempt(
  testId: string,
  userId: string | null,
  answers: Record<string, number>,
  durationUsed: number,
  questionTimes: Record<string, number> = {}
) {
  try {
    const test = await db.test.findUnique({
      where: { id: testId },
      include: { questions: true },
    });

    if (!test) throw new Error("Test not found");

    let score = 0;
    let correctCount = 0;
    let incorrectCount = 0;

    const questionResults = test.questions.map((q) => {
      const userAnswer = answers[q.id];
      const isCorrect = userAnswer === q.correctOption;

      if (userAnswer !== undefined) {
        if (isCorrect) {
          score += q.marks;
          correctCount++;
        } else {
          if (test.hasNegativeMarking) {
            score -= test.negativeMarkingValue;
          }
          incorrectCount++;
        }
      }

      return {
        questionId: q.id,
        isCorrect: userAnswer !== undefined && isCorrect,
        timeTaken: questionTimes[q.id] || 0,
        subject: q.subject || test.subject || null,
        topic: q.topic || "",
        tag: q.tagSerialNumber || "",
        type: q.type
      };
    });

    if (!userId) {
       return {
         score,
         correctCount,
         incorrectCount,
         timeTaken: durationUsed,
         answers,
         isGuest: true,
         questionResults
       };
    }

    const result = await db.$transaction(async (tx) => {
      const attempt = await tx.attempt.create({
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

      // Save individual question attempts
      const questionAttemptData = test.questions.map(q => {
        const userAnswer = answers[q.id];
        return {
          userId,
          testId,
          questionId: q.id,
          isCorrect: userAnswer === q.correctOption,
          timeTaken: questionTimes[q.id] || 0,
        };
      });

      if (questionAttemptData.length > 0) {
        await tx.questionAttempt.createMany({
          data: questionAttemptData,
        });
      }

      await tx.user.update({
        where: { id: userId },
        data: {
          cumulativeScore: {
            increment: score,
          },
        },
      });

      // Persistence of Academic Weaknesses Detected in this Attempt
      const subjectScores: Record<string, { correct: number; total: number }> = {};
      questionResults.forEach((qr: any) => {
        if (qr.subject && qr.subject !== "General" && qr.subject !== "GENERAL") {
          if (!subjectScores[qr.subject]) subjectScores[qr.subject] = { correct: 0, total: 0 };
          subjectScores[qr.subject].total += 1;
          if (qr.isCorrect) subjectScores[qr.subject].correct += 1;
        }
      });

      for (const [subject, stats] of Object.entries(subjectScores)) {
        const accuracy = (stats.correct / stats.total) * 100;
        if (accuracy < 50 && stats.total >= 3) {
          await tx.weakness.upsert({
            where: { userId_topic: { userId, topic: subject } },
            update: { lastDetectedAt: new Date(), priority: "HIGH" },
            create: { userId, topic: subject, priority: "HIGH" },
          });
        }
      }

      return attempt;
    });

    revalidatePath("/leaderboard");
    revalidatePath("/dashboard");

    return {
      ...JSON.parse(JSON.stringify(result)),
      questionResults
    };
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
    revalidatePath(`/tests/${category}`);
    if (subject) revalidatePath(`/subjects/${subject}`);

    return { success: true };
  } catch (error) {
    console.error("Error updating test:", error);
    throw new Error("Failed to update test");
  }
}

export async function toggleAdminReview(questionId: string, isReviewed: boolean) {
  try {
    const question = await db.question.findUnique({
      where: { id: questionId },
      select: { testId: true }
    });

    await db.question.update({
      where: { id: questionId },
      data: { isAdminReviewed: isReviewed },
    });

    if (question?.testId) {
      revalidatePath(`/admin/tests/${question.testId}`);
    }
    return { success: true };
  } catch (error) {
    console.error("Error toggling review:", error);
    throw new Error("Failed to update review status");
  }
}

export async function getTopicPractice(topic: string, count: number = 15, tag?: string) {
  try {
    // 1. Primary Query: Match both Topic (Subject) and Subtopic (Tag)
    let whereClause: any = {
      OR: [
        { subject: { equals: topic, mode: "insensitive" } },
        { topic: { equals: topic, mode: "insensitive" } }
      ]
    };

    if (tag) {
      whereClause = { ...whereClause, tagSerialNumber: { equals: tag, mode: "insensitive" } };
    }

    let questions = await db.question.findMany({
      where: whereClause,
      include: {
        test: {
          select: {
             title: true,
             category: true,
             hasNegativeMarking: true,
             negativeMarkingValue: true
          }
        }
      }
    });

    const shuffled = questions.sort(() => 0.5 - Math.random());
    return JSON.parse(JSON.stringify(shuffled.slice(0, Math.min(count, questions.length))));
  } catch (error) {
    console.error("Error fetching topic practice:", error);
    return [];
  }
}

export async function bulkUpdateQuestions(testId: string, topic: string, tag: string) {
  try {
    await db.question.updateMany({
      where: { testId },
      data: {
        topic: topic || undefined,
        tagSerialNumber: tag || undefined,
      },
    });

    revalidatePath(`/admin/tests/${testId}`);
    revalidatePath(`/tests/paper/${testId}`);

    return { success: true };
  } catch (error) {
    console.error("Error in bulk update questions:", error);
    throw new Error("Failed to bulk update questions");
  }
}
