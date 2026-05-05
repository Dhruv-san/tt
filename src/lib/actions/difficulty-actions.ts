"use server";

import { db } from "@/lib/db";

export async function updateQuestionDifficulties() {
  try {
    const attempts = await (db as any).enrichedQuestionAttempt.groupBy({
      by: ['questionId'],
      _count: {
        _all: true,
      },
      where: {
        isCorrect: true,
      }
    });

    const totalAttempts = await (db as any).enrichedQuestionAttempt.groupBy({
      by: ['questionId'],
      _count: {
        _all: true,
      }
    });

    for (const total of totalAttempts) {
      const correct = attempts.find(a => a.questionId === total.questionId)?._count._all || 0;
      const difficulty = 1.0 - (correct / total._count._all);

      await (db as any).questionDifficultyRating.upsert({
        where: { questionId: total.questionId },
        update: {
          totalAttempts: total._count._all,
          totalCorrect: correct,
          difficultyScore: difficulty,
          lastCalculatedAt: new Date(),
        },
        create: {
          questionId: total.questionId,
          totalAttempts: total._count._all,
          totalCorrect: correct,
          difficultyScore: difficulty,
        },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Difficulty update failed:", error);
    return { success: false };
  }
}
