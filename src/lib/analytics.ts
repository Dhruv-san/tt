import { Attempt, Test, Question } from "@prisma/client";

export type IntelligenceReport = {
  confidenceScore: number;
  avgScore: number;
  trend: number;
  consistency: number;
  subjectMetrics: Record<string, {
    accuracy: number;
    timeEfficiency: number; // marks per minute
    totalQuestions: number;
    correctQuestions: number;
  }>;
  topicFrequency: Record<string, number>;
  readinessLevel: 'Low' | 'Moderate' | 'High' | 'Exam Ready';
};

export function calculateIntelligenceReport(attempts: (Attempt & { test: Test & { questions: Question[] } })[]): IntelligenceReport {
  if (attempts.length === 0) {
    return {
      confidenceScore: 0,
      avgScore: 0,
      trend: 0,
      consistency: 0,
      subjectMetrics: {},
      topicFrequency: {},
      readinessLevel: 'Low',
    };
  }

  // 1. Avg Score (normalized to 100)
  const totalPercentage = attempts.reduce((acc, curr) => acc + (curr.score / (curr.test.totalMarks || 1)) * 100, 0);
  const avgScore = totalPercentage / attempts.length;

  // 2. Trend (Improvement over last 5 tests)
  const last5 = attempts.slice(0, 5).reverse();
  let trend = 0;
  if (last5.length >= 2) {
    const firstScore = (last5[0].score / last5[0].test.totalMarks) * 100;
    const lastScore = (last5[last5.length - 1].score / last5[last5.length - 1].test.totalMarks) * 100;
    trend = (lastScore - firstScore) / (last5.length - 1);
  }

  // 3. Consistency (Active days in a week - proxy using unique dates in last 7 attempts)
  const last7Days = new Set(attempts.slice(0, 10).map(a => new Date(a.createdAt).toDateString()));
  const consistency = Math.min((last7Days.size / 7) * 100, 100);

  // 4. Confidence Engine Formula: 0.6 avg score + 0.3 trend (capped) + 0.1 consistency
  // Normalize trend to a score out of 100 (e.g., +10% improvement = 100, -10% = 0)
  const trendScore = Math.max(0, Math.min(100, 50 + trend * 5));
  const confidenceScore = (avgScore * 0.6) + (trendScore * 0.3) + (consistency * 0.1);

  // 5. Subject & Topic Metrics
  const subjectMetrics: IntelligenceReport['subjectMetrics'] = {};
  const topicFrequency: Record<string, number> = {};

  attempts.forEach(attempt => {
    const test = attempt.test;
    const subject = test.subject || 'General';

    if (!subjectMetrics[subject]) {
      subjectMetrics[subject] = { accuracy: 0, timeEfficiency: 0, totalQuestions: 0, correctQuestions: 0 };
    }

    subjectMetrics[subject].totalQuestions += (attempt.correctCount + attempt.incorrectCount);
    subjectMetrics[subject].correctQuestions += attempt.correctCount;

    const timeInMinutes = attempt.timeTaken / 60;
    if (timeInMinutes > 0) {
      subjectMetrics[subject].timeEfficiency = (subjectMetrics[subject].timeEfficiency + (attempt.score / timeInMinutes)) / 2;
    }

    // Process questions for topics if available
    test.questions.forEach(q => {
      if (q.topic) {
        topicFrequency[q.topic] = (topicFrequency[q.topic] || 0) + 1;
      }
    });
  });

  Object.keys(subjectMetrics).forEach(key => {
    subjectMetrics[key].accuracy = (subjectMetrics[key].correctQuestions / subjectMetrics[key].totalQuestions) * 100;
  });

  // 6. Readiness Level
  let readinessLevel: IntelligenceReport['readinessLevel'] = 'Low';
  if (confidenceScore > 85) readinessLevel = 'Exam Ready';
  else if (confidenceScore > 70) readinessLevel = 'High';
  else if (confidenceScore > 50) readinessLevel = 'Moderate';

  return {
    confidenceScore,
    avgScore,
    trend,
    consistency,
    subjectMetrics,
    topicFrequency,
    readinessLevel,
  };
}
