"use server";

import { db } from "@/lib/db";

export async function getUserPeerRank(userId: string) {
  try {
    const result: any = await (db as any).$queryRaw`
      SELECT percentile_rank, cohort_id
      FROM weekly_peer_rankings
      WHERE user_id = ${userId}
    `;

    if (result && result.length > 0) {
      return {
        percentile: result[0].percentile_rank * 100,
        cohort: result[0].cohort_id
      };
    }
    return null;
  } catch (error) {
    console.error("[RANK] Error fetching peer rank:", error);
    return null;
  }
}

export async function refreshPeerRankings() {
  try {
    await (db as any).$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY weekly_peer_rankings`;
    return { success: true };
  } catch (error) {
    console.error("[RANK] Error refreshing peer rankings:", error);
    return { success: false };
  }
}
