export interface SubjectPerformance {
  subject: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
  averageTime: number;
}

export interface IntelligenceMetrics {
  subjectPerformances: SubjectPerformance[];
  overallAccuracy: number;
  timeEfficiency: number; // average time per question vs target
  confidenceScore: number;
}

export function calculateIntelligenceMetrics(
  attempts: any[],
  questionsByTestId: Record<string, any[]>
): IntelligenceMetrics {
  const subjectMap: Record<string, SubjectPerformance> = {};
  let totalCorrect = 0;
  let totalAnswered = 0;
  let totalTimeTaken = 0;

  attempts.forEach((attempt) => {
    const questions = questionsByTestId[attempt.testId] || [];
    const answers = attempt.answers as Record<string, number>;

    questions.forEach((q: any) => {
      const userAnswer = answers[q.id];
      if (userAnswer !== undefined) {
        const subject = q.subject || "General";
        if (!subjectMap[subject]) {
          subjectMap[subject] = {
            subject,
            totalQuestions: 0,
            correctCount: 0,
            incorrectCount: 0,
            accuracy: 0,
            averageTime: 0,
          };
        }

        subjectMap[subject].totalQuestions++;
        totalAnswered++;

        if (userAnswer === q.correctOption) {
          subjectMap[subject].correctCount++;
          totalCorrect++;
        } else {
          subjectMap[subject].incorrectCount++;
        }
      }
    });

    totalTimeTaken += attempt.timeTaken;
  });

  const subjectPerformances = Object.values(subjectMap).map((s) => ({
    ...s,
    accuracy: s.totalQuestions > 0 ? (s.correctCount / s.totalQuestions) * 100 : 0,
    // Note: time per subject is an approximation here since we only have total time per attempt
    averageTime: s.totalQuestions > 0 ? (totalTimeTaken / totalAnswered) : 0,
  }));

  const overallAccuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

  // Confidence Engine: 60% average performance, 30% improvement trends, 10% consistency
  // For simplicity in this recreation, we'll use overall accuracy as performance.
  // Trends and consistency would require historical comparison which we can add if needed.
  const performanceWeight = overallAccuracy * 0.6;

  // Improvement trend (mocked for now as we'd need sequential data)
  const trendWeight = (overallAccuracy > 50 ? 20 : 10) + (attempts.length > 5 ? 10 : 5);

  // Consistency (based on number of attempts)
  const consistencyWeight = Math.min(attempts.length, 10);

  const confidenceScore = Math.min(Math.round(performanceWeight + trendWeight + consistencyWeight), 100);

  return {
    subjectPerformances,
    overallAccuracy,
    timeEfficiency: totalAnswered > 0 ? totalTimeTaken / totalAnswered : 0,
    confidenceScore,
  };
}

export function getConfidenceLevel(score: number): string {
  if (score >= 80) return "High";
  if (score >= 50) return "Moderate";
  return "Developing";
}
