import { SubjectPerformance } from "./analytics";

export interface ImprovementFeedback {
  weaknesses: string[];
  recommendations: string[];
  actionPlan: string;
}

export function generateImprovementPlan(
  subjectPerformances: SubjectPerformance[]
): ImprovementFeedback {
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  // Standardized feedback string for weaknesses: 'You Are Weak in (subject_name), practice more to get better.'
  subjectPerformances.forEach((s) => {
    if (s.accuracy < 50 && s.totalQuestions >= 3) {
      weaknesses.push(`You Are Weak in ${s.subject}, practice more to get better.`);
      recommendations.push(`Focus on ${s.subject} fundamentals. Review previous mistakes in this topic.`);
    }
  });

  if (weaknesses.length === 0 && subjectPerformances.length > 0) {
    const sorted = [...subjectPerformances].sort((a, b) => a.accuracy - b.accuracy);
    const lowest = sorted[0];
    if (lowest.accuracy < 75) {
      weaknesses.push(`Your relative weakness is ${lowest.subject}.`);
      recommendations.push(`Even though you're doing well, polishing ${lowest.subject} will push your score higher.`);
    } else {
      weaknesses.push("No significant weaknesses detected!");
      recommendations.push("Keep maintaining your current study rhythm.");
    }
  }

  let actionPlan = "Start by reviewing your incorrect answers in the subjects mentioned above. ";
  if (weaknesses.length > 1) {
    actionPlan += "Prioritize the subject with the lowest accuracy first.";
  } else if (weaknesses.length === 1) {
    actionPlan += "Dedicate 30 minutes daily to targeted practice in this area.";
  } else {
    actionPlan = "Try taking a more challenging mock test to push your boundaries.";
  }

  return {
    weaknesses,
    recommendations,
    actionPlan,
  };
}
