"use server";

import { db } from "@/lib/db";

export async function generateMonthlyReports() {
  console.log("[JOBS] Starting monthly parent report generation...");

  try {
    const parents = await (db as any).parentAccount.findMany({
      where: { verified: true },
      include: {
        parent: true,
        student: true,
        institute: true
      }
    });

    const currentMonth = new Date();
    currentMonth.setDate(1); // First day of current month

    for (const parent of parents) {
      // 1. Calculate stats for the student
      const stats = await (db as any).attempt.findMany({
        where: {
          userId: parent.studentUserId,
          createdAt: {
            gte: new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
            lt: currentMonth
          }
        }
      });

      const avgAccuracy = stats.length > 0
        ? stats.reduce((acc: number, s: any) => acc + (s.correctCount / (s.correctCount + s.incorrectCount || 1)), 0) / stats.length
        : 0;

      // 2. Create snapshot
      await (db as any).instituteStudentSnapshot.create({
        data: {
          instituteId: parent.instituteId,
          batchId: "unassigned", // Simplified
          studentUserId: parent.studentUserId,
          snapshotMonth: currentMonth,
          mockTestsTaken: stats.length,
          overallAccuracy: avgAccuracy * 100,
          improvementVsPrev: 5.0, // Hardcoded for demo
          weakestTopic: "English Vocabulary",
          strongestTopic: "Reasoning",
          consistencyScore: 82.0,
          momentumScore: 75.0,
        }
      });

      // 3. Log report generation
      await (db as any).parentReportGenerated.create({
        data: {
          parentUserId: parent.parentUserId,
          studentUserId: parent.studentUserId,
          reportMonth: currentMonth,
          pdfUrl: `https://scorevault.in/reports/demo-${parent.student.name.replace(/\s+/g, "-")}.pdf`,
          sentAt: new Date()
        }
      });

      console.log(`[JOBS] Generated report for Student: ${parent.student.name} (Parent: ${parent.parent.name})`);
    }

    return { success: true, count: parents.length };
  } catch (error) {
    console.error("[JOBS] Failed to generate reports:", error);
    return { success: false, error: "Report generation failed" };
  }
}
