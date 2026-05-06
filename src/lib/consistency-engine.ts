export interface ConsistencyMetric {
  topic: string;
  avgAccuracy: number;
  stdDev: number;
  consistencyScore: number;
  stabilityLabel: 'Stable' | 'Volatile' | 'Erratic';
  sessionsMeasured: number;
}

export function calculateConsistencyMetrics(
  attempts: any[],
  questionsByTestId: Record<string, any[]>
): ConsistencyMetric[] {
  const topicAccuracies: Record<string, number[]> = {};

  attempts.forEach((attempt) => {
    const questions = questionsByTestId[attempt.testId] || attempt.test?.questions || [];
    const answers = (attempt.answers as Record<string, number>) || {};

    const topicPerformance: Record<string, { correct: number; total: number }> = {};

    questions.forEach((q: any) => {
      const userAnswer = answers[q.id];
      if (userAnswer !== undefined) {
        const topic = q.subject || "General";
        if (!topicPerformance[topic]) {
          topicPerformance[topic] = { correct: 0, total: 0 };
        }
        topicPerformance[topic].total++;
        if (userAnswer === q.correctOption) {
          topicPerformance[topic].correct++;
        }
      }
    });

    Object.entries(topicPerformance).forEach(([topic, perf]) => {
      if (perf.total > 0) {
        if (!topicAccuracies[topic]) topicAccuracies[topic] = [];
        topicAccuracies[topic].push(perf.correct / perf.total);
      }
    });
  });

  return Object.entries(topicAccuracies)
    .filter(([_, accuracies]) => accuracies.length >= 3)
    .map(([topic, accuracies]) => {
      const avg = accuracies.reduce((a, b) => a + b, 0) / accuracies.length;
      const squareDiffs = accuracies.map((value) => Math.pow(value - avg, 2));
      const variance = squareDiffs.reduce((a, b) => a + b, 0) / accuracies.length;
      const stdDev = Math.sqrt(variance);

      // Scale: 0.0 stddev = 100 score, 0.5 stddev = 0 score
      const consistencyScore = Math.max(0, Math.min(100, Math.round(100 - (stdDev * 200))));

      let stabilityLabel: 'Stable' | 'Volatile' | 'Erratic';
      if (stdDev < 0.10) stabilityLabel = 'Stable';
      else if (stdDev < 0.20) stabilityLabel = 'Volatile';
      else stabilityLabel = 'Erratic';

      return {
        topic,
        avgAccuracy: avg * 100,
        stdDev,
        consistencyScore,
        stabilityLabel,
        sessionsMeasured: accuracies.length
      };
    })
    .sort((a, b) => a.consistencyScore - b.consistencyScore);
}
