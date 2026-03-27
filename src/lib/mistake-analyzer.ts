export function analyzeMistakes(
  correctCount: number,
  incorrectCount: number,
  totalQuestions: number,
  timeTaken: number,
  totalTime: number
) {
  const attempted = correctCount + incorrectCount;
  const accuracy = attempted > 0 ? (correctCount / attempted) * 100 : 0;
  // const coverage = totalQuestions > 0 ? (attempted / totalQuestions) * 100 : 0; // Not currently returned but good for internal logic
  const timePerQuestion = attempted > 0 ? timeTaken / attempted : 0;
  const targetTimePerQuestion = totalQuestions > 0 ? totalTime / totalQuestions : 0;

  let feedback = "";
  let tone = "encouraging";

  if (attempted === 0) {
    feedback = "You didn't attempt any questions. Try to answer at least a few to see your performance metrics.";
    tone = "serious";
  } else if (accuracy > 90) {
    feedback = "Exceptional accuracy! Your foundation is rock solid. You're analyzing questions like a top performer. Focus on maintaining this speed.";
    tone = "proud";
  } else if (accuracy > 70) {
    feedback = "Good performance, but you're making 'silly mistakes' in high-pressure segments. Our heuristics suggest you're second-guessing correct choices. Trust your first instinct more.";
    tone = "analytical";
  } else if (accuracy > 40) {
    feedback = "You have the knowledge, but your application is inconsistent. You're likely rushing through the middle section. Try the 'Skip-and-Return' strategy for tough questions.";
    tone = "coach";
  } else {
    feedback = "Foundational gaps detected. You're struggling with core concepts under time constraints. We recommend revisiting the 'Subjects' vault and practicing untimed tests first.";
    tone = "serious";
  }

  if (attempted > 0 && targetTimePerQuestion > 0) {
    if (timePerQuestion < targetTimePerQuestion * 0.6) {
      feedback += " Also, you're moving too fast—high speed is causing low precision. Slow down by 15% for better results.";
    } else if (timePerQuestion > targetTimePerQuestion * 1.2) {
      feedback += " You're spending too much time on individual blockers. Learn to let go of 'ego-trap' questions.";
    }
  }

  return {
    feedback,
    tone,
    accuracy: Math.round(accuracy) || 0
  };
}
