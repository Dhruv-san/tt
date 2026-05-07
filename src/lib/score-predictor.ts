export interface MockTestResult {
  accuracy: number;           // 0 to 1
  questionsAttempted: number;
  avgTimePerQuestion: number; // seconds
  difficultyAvg: number;      // 0 to 1
  date: Date;
}

export interface PredictionResult {
  scoreLow: number;
  scoreHigh: number;
  confidence: 'low' | 'medium' | 'high';
  trendDirection: 'improving' | 'stable' | 'declining';
  daysToTargetScore: number | null;
  targetScore: number;
}

export function predictExamScore(
  mockResults: MockTestResult[],
  examConfig: {
    totalQuestions: number;
    totalMarks: number;
    negativeMarkingFactor: number;
    targetScore: number;
    timeSeconds: number;
  }
): PredictionResult {
  if (mockResults.length < 3) {
    throw new Error('Minimum 3 mock tests required for prediction');
  }

  const { totalQuestions, totalMarks, negativeMarkingFactor, targetScore, timeSeconds } = examConfig;

  const accuracies = mockResults.map(r => r.accuracy);
  const n = accuracies.length;
  const avgAccuracy = accuracies.reduce((a, b) => a + b, 0) / n;

  const firstHalf = accuracies.slice(0, Math.floor(n / 2));
  const secondHalf = accuracies.slice(Math.floor(n / 2));
  const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / (firstHalf.length || 1);
  const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / (secondHalf.length || 1);

  const trendDirection =
    secondAvg > firstAvg + 0.03 ? 'improving' :
    secondAvg < firstAvg - 0.03 ? 'declining' : 'stable';

  const latestSpeed = mockResults[mockResults.length - 1].avgTimePerQuestion;
  const projectedAttempted = Math.min(totalQuestions, Math.floor(timeSeconds / (latestSpeed || 60)));

  const correct = Math.round(projectedAttempted * avgAccuracy);
  const wrong = projectedAttempted - correct;
  const rawScore = correct - (wrong * negativeMarkingFactor);
  const normalizedScore = (rawScore / totalQuestions) * totalMarks;

  const confidenceWidth = n >= 8 ? 0.02 : n >= 5 ? 0.03 : 0.05;
  const scoreLow = Math.max(0, Math.round(normalizedScore * (1 - confidenceWidth)));
  const scoreHigh = Math.min(totalMarks, Math.round(normalizedScore * (1 + confidenceWidth)));

  const confidence: 'low' | 'medium' | 'high' = n >= 8 ? 'high' : n >= 5 ? 'medium' : 'low';

  let daysToTargetScore: number | null = null;
  if (trendDirection === 'improving' && normalizedScore < targetScore) {
    const improvementRate = (secondAvg - firstAvg) / (mockResults.length / 2);
    if (improvementRate > 0) {
      const accuracyNeeded = targetScore / totalMarks;
      const sessionsNeeded = Math.ceil((accuracyNeeded - avgAccuracy) / improvementRate);
      daysToTargetScore = sessionsNeeded * 7;
    }
  }

  return { scoreLow, scoreHigh, confidence, trendDirection, daysToTargetScore, targetScore };
}
