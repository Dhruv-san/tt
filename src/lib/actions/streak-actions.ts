"use server";

import { db } from "@/lib/db";

export async function updateAccuracyStreak(
  userId: string,
  tagId: string,
  sessionAccuracy: number
): Promise<void> {
  try {
    const threshold = 0.70; // Must maintain 70% accuracy to keep streak

    const existing: any = await (db as any).accuracyStreak.findUnique({
      where: { userId_tagId: { userId, tagId } }
    });

    if (!existing) {
      await (db as any).accuracyStreak.create({
        data: {
          userId,
          tagId,
          currentStreak: sessionAccuracy >= threshold ? 1 : 0,
          bestStreak: sessionAccuracy >= threshold ? 1 : 0,
          streakStartedAt: sessionAccuracy >= threshold ? new Date() : null,
          lastSessionAt: new Date()
        }
      });
      return;
    }

    if (sessionAccuracy >= threshold) {
      const newStreak = existing.currentStreak + 1;
      await (db as any).accuracyStreak.update({
        where: { id: existing.id },
        data: {
          currentStreak: newStreak,
          bestStreak: Math.max(existing.bestStreak, newStreak),
          streakStartedAt: existing.currentStreak === 0 ? new Date() : existing.streakStartedAt,
          lastSessionAt: new Date(),
          streakBrokenAt: null
        }
      });
    } else {
      await (db as any).accuracyStreak.update({
        where: { id: existing.id },
        data: {
          currentStreak: 0,
          streakBrokenAt: new Date(),
          lastSessionAt: new Date()
        }
      });
    }
  } catch (error) {
    console.error("[STREAK] Error updating accuracy streak:", error);
  }
}
