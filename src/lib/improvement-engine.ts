import { SubjectPerformance } from "./analytics";

export interface ImprovementFeedback {
  weaknesses: string[];
  recommendations: string[];
  actionPlan: string;
  weakestArea?: string;
}

export function generateImprovementPlan(
  subjectPerformances: SubjectPerformance[]
): ImprovementFeedback {
  try {
    const weaknesses: string[] = [];
    const recommendations: string[] = [];

    // Sort to find the absolute weakest area
    const sorted = [...subjectPerformances].sort((a, b) => a.accuracy - b.accuracy);
    const weakest = sorted.length > 0 ? sorted[0] : null;

    // Identify weak areas (accuracy < 50%)
    const weakAreas = subjectPerformances.filter((s) => s.accuracy < 50 && s.totalQuestions >= 2);

    weakAreas.forEach((s) => {
      // Memory standardized feedback string
      weaknesses.push(`You Are Weak in ${s.subject}, practice more to get better.`);

      // Dynamic recommendation based on severity
      if (s.accuracy < 30) {
        recommendations.push(`Re-study the theoretical foundations of ${s.subject}. You are missing core conceptual links.`);
      } else {
        recommendations.push(`Focus on high-yield questions in ${s.subject}. Review your last 5 mistakes in this topic.`);
      }
    });

    if (weaknesses.length === 0 && weakest) {
      if (weakest.accuracy < 75) {
        weaknesses.push(`Your relative weakness is ${weakest.subject}.`);
        recommendations.push(`Polish your knowledge in ${weakest.subject} to secure a higher rank.`);
      } else {
        weaknesses.push("No significant weaknesses detected!");
        recommendations.push("Maintain your current rhythm to stay in the top 1%.");
      }
    }

    // Generate specific Action Plan
    let actionPlan = "Start by reviewing your incorrect answers.";
    if (weakest && weakest.accuracy < 50) {
      actionPlan = `Urgent: Spend 20 minutes on ${weakest.subject} theory today. Then, take a focused 10-question practice test.`;
    } else if (weakest && weakest.accuracy < 75) {
      actionPlan = `Daily Goal: Solve 5 challenging questions in ${weakest.subject} to bridge the gap to 80% accuracy.`;
    } else if (weakest) {
      actionPlan = `Refinement: Review your time management for ${weakest.subject}. Try to reduce time per question by 5 seconds.`;
    } else {
      actionPlan = "Take your first mock test to generate a personalized improvement plan.";
    }

    return {
      weaknesses,
      recommendations,
      actionPlan,
      weakestArea: weakest?.subject
    };
  } catch (error) {
    console.error("Critical: Improvement Engine Failed:", error);
    return {
      weaknesses: ["Analysis loop disrupted."],
      recommendations: ["Continue standard practice."],
      actionPlan: "Please take another test to restart the analysis loop.",
    };
  }
}
