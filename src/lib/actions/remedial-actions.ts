"use server";

import { db } from "@/lib/db";
import { updateAbilityEstimate, selectAdaptiveQuestions } from "@/lib/irt-engine";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { updateTopicSchedule } from "@/lib/spaced-repetition";

export async function updateUserAbility(userId: string, sessionId: string) {
  try {
    const attempts: any = await (db as any).enrichedQuestionAttempt.findMany({
      where: { attemptId: sessionId },
      include: {
        question: {
          include: {
            difficultyRating: true
          }
        }
      }
    });

    for (const attempt of attempts) {
      const tagId = attempt.question.topic || attempt.question.subject || "general";

      const currentEstimate: any = await (db as any).userAbilityEstimate.findUnique({
        where: { userId_tagId: { userId, tagId } }
      }) || { abilityTheta: 0, sampleSize: 0 };

      const newTheta = updateAbilityEstimate(
        currentEstimate.abilityTheta,
        attempt.isCorrect,
        attempt.question.difficultyRating?.difficultyScore || 0.5
      );

      await (db as any).userAbilityEstimate.upsert({
        where: { userId_tagId: { userId, tagId } },
        update: {
          abilityTheta: newTheta,
          sampleSize: currentEstimate.sampleSize + 1,
          lastUpdatedAt: new Date()
        },
        create: {
          userId,
          tagId,
          abilityTheta: newTheta,
          sampleSize: 1
        }
      });
    }
  } catch (error) {
    console.error("[IRT] Error updating user ability:", error);
  }
}

export async function getRemedialPractice(userId: string, tagId: string, count: number = 15) {
  try {
    const isAdaptiveEnabled = await isFeatureEnabled('adaptive_difficulty', userId);

    let questionIds: string[] = [];

    if (isAdaptiveEnabled) {
      const estimate: any = await (db as any).userAbilityEstimate.findUnique({
        where: { userId_tagId: { userId, tagId } }
      }) || { abilityTheta: 0 };

      const availableQuestions: any = await (db as any).question.findMany({
        where: {
          OR: [
            { topic: tagId },
            { subject: tagId },
            { tagSerialNumber: tagId }
          ],
          NOT: {
            enrichedQuestionAttempts: {
              some: {
                userId,
                createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
              }
            }
          }
        },
        include: {
          difficultyRating: true
        }
      });

      questionIds = selectAdaptiveQuestions(
        estimate.abilityTheta,
        availableQuestions.map((q: any) => ({
          id: q.id,
          difficultyScore: q.difficultyRating?.difficultyScore || 0.5
        })),
        count
      );
    }

    if (questionIds.length < count) {
      const remainingCount = count - questionIds.length;
      const fallbackQuestions = await (db as any).question.findMany({
        where: {
          OR: [
            { topic: tagId },
            { subject: tagId },
            { tagSerialNumber: tagId }
          ],
          id: { notIn: questionIds }
        },
        take: remainingCount,
      });
      questionIds.push(...fallbackQuestions.map((q: any) => q.id));
    }

    const questions = await (db as any).question.findMany({
      where: { id: { in: questionIds } }
    });

    return JSON.parse(JSON.stringify(questions.sort(() => Math.random() - 0.5)));
  } catch (error) {
    console.error("[IRT] Error fetching remedial practice:", error);
    return [];
  }
}

export async function finishPracticeSession(userId: string, tagId: string, score: number, total: number) {
  try {
    const accuracy = score / total;
    const srsEnabled = await isFeatureEnabled('spaced_repetition', userId);

    if (srsEnabled) {
      await updateTopicSchedule(userId, tagId, accuracy);
    }

    return { success: true };
  } catch (error) {
    console.error("[SRS] Error finishing practice:", error);
    return { success: false };
  }
}
