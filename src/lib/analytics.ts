import { db } from "./db";

export async function getUserAnalytics(userId: string) {
  const attempts = await db.attempt.findMany({
    where: { userId },
    include: { test: true },
    orderBy: { createdAt: "desc" },
  });

  const subjectStats: Record<string, { correct: number; total: number; attempts: number }> = {};

  attempts.forEach((attempt: any) => {
    const subject = attempt.test.subject || "General";
    if (!subjectStats[subject]) {
      subjectStats[subject] = { correct: 0, total: 0, attempts: 0 };
    }
    subjectStats[subject].correct += attempt.correctCount;
    subjectStats[subject].total += (attempt.correctCount + attempt.incorrectCount);
    subjectStats[subject].attempts += 1;
  });

  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  return {
    subjectPerformances,
    totalTests: attempts.length,
    averageAccuracy: subjectPerformances.length > 0
      ? subjectPerformances.reduce((acc, curr) => acc + curr.accuracy, 0) / subjectPerformances.length
      : 0
  };
}
