import { db } from './db';

export type ErrorType =
  | 'conceptual_gap'
  | 'silly_mistake'
  | 'time_pressure'
  | 'blind_guess'
  | 'trap_answer';

interface AttemptContext {
  questionId: string;
  tagId?: string;
  userId: string;
  isCorrect: boolean;
  timeTakenSeconds: number;
  selectedOptionIndex: number;
  correctOptionIndex: number;
  mostCommonWrongOptionIndex: number;
  questionsRemaining: number;
  totalQuestions: number;
}

export function classifyError(ctx: AttemptContext): ErrorType {
  const {
    timeTakenSeconds,
    selectedOptionIndex,
    mostCommonWrongOptionIndex,
    questionsRemaining,
    totalQuestions
  } = ctx;

  // Rule 1: Blind Guess — answered in under 8 seconds
  if (timeTakenSeconds < 8) {
    return 'blind_guess';
  }

  // Rule 2: Trap Answer — selected the most common wrong option
  if (selectedOptionIndex === mostCommonWrongOptionIndex && mostCommonWrongOptionIndex !== -1) {
    return 'trap_answer';
  }

  // Rule 3: Time Pressure — answered in final 20% of test time
  const inLastFifth = questionsRemaining < (totalQuestions * 0.2);
  const answeredFast = timeTakenSeconds < 15;
  if (inLastFifth && answeredFast) {
    return 'time_pressure';
  }

  return 'conceptual_gap'; // default
}

export async function classifyConceptualVsSilly(
  userId: string,
  tagId: string,
  timeTakenSeconds: number
): Promise<'conceptual_gap' | 'silly_mistake'> {
  try {
    const history: any = await (db as any).enrichedQuestionAttempt.findMany({
      where: {
        userId,
        question: {
          tagSerialNumber: tagId // Using tagSerialNumber as the topic grouping for now
        },
        createdAt: {
          lt: new Date(Date.now() - 60 * 60 * 1000)
        }
      },
      select: {
        isCorrect: true
      }
    });

    if (history.length < 5) return 'conceptual_gap';

    const correctCount = history.filter((h: any) => h.isCorrect).length;
    const historicalAccuracy = correctCount / history.length;

    if (historicalAccuracy > 0.65 && timeTakenSeconds > 20) {
      return 'silly_mistake';
    }
  } catch (error) {
    console.error("Error in historical classification:", error);
  }

  return 'conceptual_gap';
}

export async function processErrorTaxonomy(sessionId: string, userId: string) {
  try {
    const attempts: any = await (db as any).enrichedQuestionAttempt.findMany({
      where: { attemptId: sessionId, isCorrect: false },
      include: {
        question: {
          include: {
            difficultyRating: true
          }
        },
        attempt: {
          include: {
            test: {
              include: {
                questions: true
              }
            }
          }
        }
      }
    });

    for (const attempt of attempts) {
      const totalQuestions = attempt.attempt.test.questions.length;
      const questionsRemaining = totalQuestions - attempt.attemptSequence;

      // Heuristic for trap answer: if we don't have enough data yet, we skip rule 2
      // In a real system, we'd calculate mostCommonWrongOptionIndex from all attempts
      const mostCommonWrong = -1;

      let errorType = classifyError({
        questionId: attempt.questionId,
        userId,
        isCorrect: false,
        timeTakenSeconds: attempt.timeTakenSeconds || 0,
        selectedOptionIndex: attempt.selectedOptionIndex ?? -1,
        correctOptionIndex: attempt.question.correctOption,
        mostCommonWrongOptionIndex: mostCommonWrong,
        questionsRemaining,
        totalQuestions
      });

      if (errorType === 'conceptual_gap') {
        const refined = await classifyConceptualVsSilly(
          userId,
          attempt.question.tagSerialNumber || 'general',
          attempt.timeTakenSeconds || 0
        );
        errorType = refined;
      }

      await (db as any).enrichedQuestionAttempt.update({
        where: { id: attempt.id },
        data: { errorType }
      });
    }
  } catch (error) {
    console.error("Error processing error taxonomy:", error);
  }
}
