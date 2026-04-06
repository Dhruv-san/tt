import { QuestionType } from "@prisma/client";

export interface QuestionAttemptResult {
  questionId: string;
  isCorrect: boolean;
  timeTaken: number;
  subject: string;
  topic?: string;
  tag?: string;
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
    // Group by Subject + Tag (Subtopic)
    // If subject is missing, we exclude it from analysis
    if (!a.subject) return;

    const subject = a.subject;
    const tag = a.tag || "";
    const key = tag ? `${subject}|||${tag}` : subject;

    if (!topicMap[key]) topicMap[key] = { total: 0, correct: 0, time: 0, subject, tag };
    topicMap[key].total += 1;
    if (a.isCorrect) topicMap[key].correct += 1;
    topicMap[key].time += a.timeTaken;

    // Type Stats
    const type = a.type;
    if (!typeMap[type]) typeMap[type] = { total: 0, correct: 0, time: 0 };
    typeMap[type].total += 1;
    if (a.isCorrect) typeMap[type].correct += 1;
    typeMap[type].time += a.timeTaken;
  });

  const topicStats: TopicPerformance[] = Object.entries(topicMap).map(([key, stats]) => {
    const accuracy = (stats.correct / stats.total) * 100;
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
    accuracy: (stats.correct / stats.total) * 100,
    avgTime: stats.time / stats.total,
  }));

  return { topicStats, typeStats };
}

export function generateFeedback(topicStats: TopicPerformance[], typeStats: TypePerformance[]): ImprovementFeedback[] {
  return topicStats.map((stat) => {
    let feedback = "";
    const actions: string[] = [];

    // Clean presentation: "Subject: Subtopic"
    const label = stat.tag ? `${stat.subject}: ${stat.tag}` : stat.subject;

    if (stat.accuracy < 50) {
      feedback = `You Are Weak in ${stat.subject}, practice more to get better.`;
      actions.push(`Review fundamental theory for ${label}`);
      actions.push(`Practice targeted drills to improve in ${label}`);
    } else if (stat.avgTime > 45 && stat.accuracy >= 75) {
      feedback = `You are slow in ${label}. Practice timed drills to improve speed.`;
      actions.push(`Solve 10 questions in ${label} with a 30s timer`);
    } else if (stat.avgTime < 10 && stat.accuracy < 70) {
      feedback = `You are rushing in ${label}. Read questions more carefully.`;
      actions.push(`Retry incorrect questions in ${label} without a timer`);
    } else if (stat.accuracy >= 80 && stat.avgTime < 30) {
      feedback = `You are strong in ${label}. Maintain this consistency.`;
      actions.push(`Attempt advanced-level challenges in ${label}`);
    } else {
      feedback = `You have moderate grip on ${label}. Consistent practice will help.`;
      actions.push(`Practice 10 random questions in ${label}`);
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
