/**
 * IRT-Lite Engine for ScoreVault
 * Uses a simplified 1PL (Rasch) model for ability estimation and question selection.
 */

export function updateAbilityEstimate(
  currentTheta: number,  // current ability (-3 to +3)
  isCorrect: boolean,
  questionDifficulty: number,  // 0 to 1
  learningRate: number = 0.3
): number {
  // Convert difficulty from 0-1 scale to IRT b-parameter (-3 to +3)
  const bParam = (questionDifficulty - 0.5) * 6; // maps 0→-3, 0.5→0, 1→+3

  // Probability of correct answer given current ability (1PL IRT model)
  const pCorrect = 1 / (1 + Math.exp(-(currentTheta - bParam)));

  // Update ability estimate
  const observed = isCorrect ? 1 : 0;
  const newTheta = currentTheta + learningRate * (observed - pCorrect);

  // Clamp to -3 to +3
  return Math.max(-3, Math.min(3, newTheta));
}

export function selectAdaptiveQuestions(
  userTheta: number,
  availableQuestions: Array<{ id: string; difficultyScore: number }>,
  targetCount: number = 10
): string[] {
  // Target questions at ability + 0.1 difficulty step above current level
  // Zone of Proximal Development
  const targetDifficulty = Math.min(1.0, (userTheta / 6) + 0.5 + 0.1);

  const scored = availableQuestions
    .map(q => ({
      id: q.id,
      proximity: Math.abs(q.difficultyScore - targetDifficulty)
    }))
    .sort((a, b) => a.proximity - b.proximity);

  // Take top candidates, then randomize among the closest matches
  const candidates = scored.slice(0, targetCount * 3);
  const shuffled = candidates.sort(() => Math.random() - 0.5);

  return shuffled.slice(0, targetCount).map(q => q.id);
}
