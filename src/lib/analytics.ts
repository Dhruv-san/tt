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
  try {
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
          // Priority: Topic > Tag Serial Number > Subject > General
          // This ensures we pull specific Tags and Topics assigned by Admin
          const subjectName = q.topic || q.tagSerialNumber || q.subject || "General";

          if (!subjectMap[subjectName]) {
            subjectMap[subjectName] = {
              subject: subjectName,
              totalQuestions: 0,
              correctCount: 0,
              incorrectCount: 0,
              accuracy: 0,
              averageTime: 0,
            };
          }

          subjectMap[subjectName].totalQuestions++;
          totalAnswered++;

          if (userAnswer === q.correctOption) {
            subjectMap[subjectName].correctCount++;
            totalCorrect++;
          } else {
            subjectMap[subjectName].incorrectCount++;
          }
        }
      });

      totalTimeTaken += attempt.timeTaken || 0;
    });

    const subjectPerformances = Object.values(subjectMap).map((s) => ({
      ...s,
      accuracy: s.totalQuestions > 0 ? (s.correctCount / s.totalQuestions) * 100 : 0,
      averageTime: s.totalQuestions > 0 ? (totalTimeTaken / totalAnswered) : 0,
    }));

    const overallAccuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

    // Confidence Engine: Weighted performance metrics
    const performanceWeight = overallAccuracy * 0.6;
    const trendWeight = (overallAccuracy > 50 ? 20 : 10) + (attempts.length > 5 ? 10 : 5);
    const consistencyWeight = Math.min(attempts.length, 10);

    const confidenceScore = Math.min(Math.round(performanceWeight + trendWeight + consistencyWeight), 100);

    return {
      subjectPerformances,
      overallAccuracy,
      timeEfficiency: totalAnswered > 0 ? totalTimeTaken / totalAnswered : 0,
      confidenceScore,
    };
  } catch (error) {
    console.error("Critical: Analytics Calculation Failed:", error);
    return {
      subjectPerformances: [],
      overallAccuracy: 0,
      timeEfficiency: 0,
      confidenceScore: 0,
    };
  }
}

export function getConfidenceLevel(score: number): string {
  if (score >= 80) return "High";
  if (score >= 50) return "Moderate";
  return "Developing";
}
