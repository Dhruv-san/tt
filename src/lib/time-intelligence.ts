import { db } from './db';

export function calculateTimeProjection(
  avgTimePerQuestion: number,    // in seconds
  totalQuestionsInExam: number,
  totalExamTimeSeconds: number
): {
  projectedQuestionsAttempted: number;
  questionsNotReached: number;
  timeoutRisk: 'safe' | 'moderate' | 'critical';
} {
  const projectedAttempted = Math.floor(totalExamTimeSeconds / Math.max(1, avgTimePerQuestion));
  const questionsNotReached = Math.max(0, totalQuestionsInExam - projectedAttempted);

  const timeoutRisk =
    questionsNotReached === 0 ? 'safe' :
    questionsNotReached <= 5 ? 'moderate' : 'critical';

  return { projectedQuestionsAttempted: projectedAttempted, questionsNotReached, timeoutRisk };
}

export async function getTopicTimeAnalysis(userId: string, targetSecondsPerQuestion: number = 60) {
  try {
    const result: any = await (db as any).$queryRaw`
      SELECT
        q.subject as topic,
        AVG(qa."timeTakenSeconds") as user_avg_seconds,
        (
          SELECT AVG(qa2."timeTakenSeconds")
          FROM enriched_question_attempts qa2
          JOIN "Question" q2 ON qa2."questionId" = q2.id
          WHERE q2.subject = q.subject
            AND qa2."userId" != ${userId}
        ) as global_avg_seconds
      FROM enriched_question_attempts qa
      JOIN "Question" q ON qa."questionId" = q.id
      WHERE qa."userId" = ${userId}
        AND qa."createdAt" > NOW() - INTERVAL '30 days'
      GROUP BY q.subject
      ORDER BY user_avg_seconds DESC
    `;

    return result.map((r: any) => ({
      topic: r.topic,
      userAvg: Number(r.user_avg_seconds) || 0,
      globalAvg: Number(r.global_avg_seconds) || 0,
      isSpeedTrap: (Number(r.user_avg_seconds) || 0) > (targetSecondsPerQuestion * 1.4)
    }));
  } catch (error) {
    console.error("[TIME] Error fetching time analysis:", error);
    return [];
  }
}
