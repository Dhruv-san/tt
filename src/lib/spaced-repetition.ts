import { db } from './db';

interface ReviewResult {
  accuracy: number;
}

interface ScheduleRecord {
  easeFactor: number;
  intervalDays: number;
  repetitionCount: number;
}

export function calculateNextReview(
  current: ScheduleRecord,
  result: ReviewResult
): ScheduleRecord {
  // Quality score (0-5)
  let quality: number;
  if (result.accuracy < 0.5) quality = 0;
  else if (result.accuracy < 0.65) quality = 2;
  else if (result.accuracy < 0.8) quality = 3;
  else if (result.accuracy < 0.9) quality = 4;
  else quality = 5;

  let { easeFactor, intervalDays, repetitionCount } = current;

  if (quality < 3) {
    repetitionCount = 0;
    intervalDays = 1;
  } else {
    if (repetitionCount === 0) {
      intervalDays = 1;
    } else if (repetitionCount === 1) {
      intervalDays = 3;
    } else {
      intervalDays = Math.round(intervalDays * easeFactor);
    }
    repetitionCount += 1;
  }

  easeFactor = Math.max(
    1.3,
    easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)
  );

  return { easeFactor, intervalDays, repetitionCount };
}

export async function updateTopicSchedule(
  userId: string,
  tagId: string,
  accuracy: number
): Promise<void> {
  try {
    const existing: any = await (db as any).topicReviewSchedule.findUnique({
      where: { userId_tagId: { userId, tagId } }
    });

    const current = existing ? {
      easeFactor: existing.easeFactor,
      intervalDays: existing.intervalDays,
      repetitionCount: existing.repetitionCount
    } : {
      easeFactor: 2.50,
      intervalDays: 1,
      repetitionCount: 0
    };

    const next = calculateNextReview(current, { accuracy });

    const status = accuracy >= 0.85 && next.intervalDays >= 21 ? 'mastered'
      : accuracy >= 0.7 ? 'review'
      : 'learning';

    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + next.intervalDays);

    await (db as any).topicReviewSchedule.upsert({
      where: { userId_tagId: { userId, tagId } },
      update: {
        easeFactor: next.easeFactor,
        intervalDays: next.intervalDays,
        repetitionCount: next.repetitionCount,
        nextReviewDate,
        lastReviewDate: new Date(),
        lastReviewScore: accuracy,
        status,
        updatedAt: new Date()
      },
      create: {
        userId,
        tagId,
        easeFactor: next.easeFactor,
        intervalDays: next.intervalDays,
        repetitionCount: next.repetitionCount,
        nextReviewDate,
        lastReviewDate: new Date(),
        lastReviewScore: accuracy,
        status
      }
    });
  } catch (error) {
    console.error("[SRS] Error updating topic schedule:", error);
  }
}
