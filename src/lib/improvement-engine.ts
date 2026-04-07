import { QuestionType } from "@prisma/client";

export interface QuestionAttemptResult {
  questionId: string;
  isCorrect: boolean;
  timeTaken: number;
  subject: string | null;
  topic?: string | null;
  tag?: string | null;
  type: QuestionType;
}

export interface TopicPerformance {
  subject: string;
  tag?: string;
  total: number;
  correct: number;
  accuracy: number;
  avgTime: number;
  status: "Weak" | "Moderate" | "Strong";
}

export interface TypePerformance {
  type: QuestionType;
  total: number;
  correct: number;
  accuracy: number;
  avgTime: number;
}

export interface ImprovementFeedback {
  subject: string;
  tag?: string;
  feedback: string;
  actions: string[];
  status: "Weak" | "Moderate" | "Strong";
}

export function analyzePerformance(attempts: QuestionAttemptResult[]) {
  const topicMap: Record<string, { total: number; correct: number; time: number, subject: string, tag?: string }> = {};
  const typeMap: Record<string, { total: number; correct: number; time: number }> = {};

  attempts.forEach((a) => {
    // If subject is missing or "General", we exclude it from analysis to maintain academic integrity
    if (!a.subject || a.subject === "General" || a.subject === "GENERAL") return;

    const subject = a.subject;
    const tag = a.tag || "";
    // Ensure grouping by subject and specific academic tag
    const key = tag ? `${subject}|||${tag}` : subject;

    if (!topicMap[key]) topicMap[key] = { total: 0, correct: 0, time: 0, subject, tag };
    topicMap[key].total += 1;
    if (a.isCorrect) topicMap[key].correct += 1;
    topicMap[key].time += a.timeTaken;

    // Type Stats
    const type = a.type || "CONCEPTUAL";
    if (!typeMap[type]) typeMap[type] = { total: 0, correct: 0, time: 0 };
    typeMap[type].total += 1;
    if (a.isCorrect) typeMap[type].correct += 1;
    typeMap[type].time += a.timeTaken;
  });

  const topicStats: TopicPerformance[] = Object.entries(topicMap).map(([key, stats]) => {
    const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0;
    return {
      subject: stats.subject,
      tag: stats.tag,
      total: stats.total,
      correct: stats.correct,
      accuracy,
      avgTime: stats.time / stats.total,
      status: accuracy < 50 ? "Weak" : accuracy < 75 ? "Moderate" : "Strong",
    };
  });

  const typeStats: TypePerformance[] = Object.entries(typeMap).map(([type, stats]) => ({
    type: type as QuestionType,
    total: stats.total,
    correct: stats.correct,
    accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
    avgTime: stats.time / stats.total,
  }));

  return { topicStats, typeStats };
}

export function generateFeedback(topicStats: TopicPerformance[], typeStats: TypePerformance[]): ImprovementFeedback[] {
  return topicStats.map((stat) => {
    let feedback = "";
    const actions: string[] = [];

    // Exact requested format for weak subjects
    const displaySubject = stat.tag ? `${stat.subject} (${stat.tag})` : stat.subject;

    if (stat.accuracy < 50) {
      feedback = `You Are Weak in ${stat.subject}, practice more to get better.`;
      actions.push(`Review fundamental theory for ${displaySubject}`);
      actions.push(`Practice targeted drills to improve in ${displaySubject}`);
    } else if (stat.avgTime > 45 && stat.accuracy >= 75) {
      feedback = `You are slow in ${displaySubject}. Practice timed drills to improve speed.`;
      actions.push(`Solve 10 questions in ${displaySubject} with a 30s timer`);
    } else if (stat.avgTime < 10 && stat.accuracy < 70) {
      feedback = `You are rushing in ${displaySubject}. Read questions more carefully.`;
      actions.push(`Retry incorrect questions in ${displaySubject} without a timer`);
    } else if (stat.accuracy >= 80 && stat.avgTime < 30) {
      feedback = `You are strong in ${displaySubject}. Maintain this consistency.`;
      actions.push(`Attempt advanced-level challenges in ${displaySubject}`);
    } else {
      feedback = `You have moderate grip on ${displaySubject}. Consistent practice will help.`;
      actions.push(`Practice 10 random questions in ${displaySubject}`);
    }

    return {
      subject: stat.subject,
      tag: stat.tag,
      feedback,
      actions,
      status: stat.status
    };
  });
}
