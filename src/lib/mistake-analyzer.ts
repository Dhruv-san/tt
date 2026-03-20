export function analyzeMistakes(correctCount: number, incorrectCount: number, totalQuestions: number, timeTaken: number, totalTime: number) {
  const accuracy = totalQuestions > 0 ? (correctCount / (correctCount + incorrectCount)) * 100 : 0;
  const coverage = (correctCount + incorrectCount) / totalQuestions;
  const timePerQuestion = (correctCount + incorrectCount) > 0 ? timeTaken / (correctCount + incorrectCount) : 0;
  const targetTimePerQuestion = totalTime / totalQuestions;

  let feedback = "";
  let tone = "encouraging";

  if (accuracy > 90) {
    feedback = "Exceptional accuracy! Your foundation is rock solid. You're analyzing questions like a Lucknow topper. Focus on maintaining this speed.";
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

  if (timePerQuestion < targetTimePerQuestion * 0.6) {
    feedback += " Also, you're moving too fast—high speed is causing low precision. Slow down by 15% for better results.";
  } else if (timePerQuestion > targetTimePerQuestion * 1.2) {
    feedback += " You're spending too much time on individual blockers. Learn to let go of 'ego-trap' questions.";
  }

  return { feedback, tone, accuracy: Math.round(accuracy) };
}
