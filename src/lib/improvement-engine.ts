import { QuestionType } from "@prisma/client";

export interface QuestionAttemptResult {
  questionId: string;
  isCorrect: boolean;
  timeTaken: number;
  topic: string;
  type: QuestionType;
}

export interface TopicPerformance {
  topic: string;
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
  topic: string;
  feedback: string;
  actions: string[];
}

export function analyzePerformance(attempts: QuestionAttemptResult[]) {
  const topicMap: Record<string, { total: number; correct: number; time: number }> = {};
  const typeMap: Record<string, { total: number; correct: number; time: number }> = {};

  attempts.forEach((a) => {
    // Topic Stats
    const topic = a.topic || "General";
    if (!topicMap[topic]) topicMap[topic] = { total: 0, correct: 0, time: 0 };
    topicMap[topic].total += 1;
    if (a.isCorrect) topicMap[topic].correct += 1;
    topicMap[topic].time += a.timeTaken;

    // Type Stats
    const type = a.type;
    if (!typeMap[type]) typeMap[type] = { total: 0, correct: 0, time: 0 };
    typeMap[type].total += 1;
    if (a.isCorrect) typeMap[type].correct += 1;
    typeMap[type].time += a.timeTaken;
  });

  const topicStats: TopicPerformance[] = Object.entries(topicMap).map(([topic, stats]) => {
    const accuracy = (stats.correct / stats.total) * 100;
    return {
      topic,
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

    // Rule-based logic
    if (stat.accuracy < 50) {
      feedback = `You are weak in ${stat.topic}. Focus on building basic concepts.`;
      actions.push(`Review fundamental theory for ${stat.topic}`);
      actions.push(`Practice 15 beginner-level questions in ${stat.topic}`);
    } else if (stat.avgTime > 45 && stat.accuracy >= 75) {
      feedback = `You are slow in ${stat.topic}. Practice timed drills to improve speed.`;
      actions.push(`Solve 10 questions in ${stat.topic} with a 30s timer per question`);
    } else if (stat.avgTime < 10 && stat.accuracy < 70) {
      feedback = `You are rushing in ${stat.topic}. Read questions more carefully.`;
      actions.push(`Retry incorrect questions in ${stat.topic} without a timer`);
    } else if (stat.accuracy >= 80 && stat.avgTime < 30) {
      feedback = `You are strong in ${stat.topic}. Maintain this consistency.`;
      actions.push(`Attempt advanced-level challenges in ${stat.topic}`);
    } else {
      feedback = `You have moderate grip on ${stat.topic}. Consistent practice will help.`;
      actions.push(`Practice 10 random questions in ${stat.topic}`);
    }

    return {
      topic: stat.topic,
      feedback,
      actions,
    };
  });
}
