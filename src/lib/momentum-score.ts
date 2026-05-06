import { db } from './db';

export function calculateMomentumScore(
  currentScore: number,
  sessionAccuracy: number,     // 0 to 1
  questionCount: number,       // questions attempted in session
  daysSinceLastSession: number
): number {
  // Daily decay — score drops 3 points per idle day
  const decayedScore = Math.max(0, currentScore - (daysSinceLastSession * 3));

  // Session quality bonus — up to +15 points for a great session
  const accuracyBonus = sessionAccuracy * 10;
  const volumeBonus = Math.min(5, questionCount / 10);

  const newScore = Math.min(100, decayedScore + accuracyBonus + volumeBonus);

  return Math.round(newScore * 10) / 10;
}

export async function updateMomentum(userId: string, accuracy: number, questionCount: number) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const latestSnapshot: any = await (db as any).userPerformanceSnapshot.findFirst({
      where: { userId },
      orderBy: { snapshotDate: 'desc' }
    });

    let currentMomentum = 50.0;
    let daysSince = 0;

    if (latestSnapshot) {
      currentMomentum = latestSnapshot.momentumScore;
      const lastDate = new Date(latestSnapshot.snapshotDate);
      lastDate.setHours(0, 0, 0, 0);
      daysSince = Math.max(0, Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)));
    }

    const newMomentum = calculateMomentumScore(currentMomentum, accuracy, questionCount, daysSince);

    await (db as any).userPerformanceSnapshot.upsert({
      where: {
        userId_snapshotDate: {
          userId,
          snapshotDate: today
        }
      },
      update: {
        momentumScore: newMomentum,
        overallAccuracy: accuracy * 100,
        totalQuestionsAttempted: { increment: questionCount },
        updatedAt: new Date()
      },
      create: {
        userId,
        snapshotDate: today,
        momentumScore: newMomentum,
        overallAccuracy: accuracy * 100,
        totalQuestionsAttempted: questionCount
      }
    });

    return newMomentum;
  } catch (error) {
    console.error("[MOMENTUM] Error updating momentum:", error);
    return 50.0;
  }
}
