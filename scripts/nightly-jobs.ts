import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runJobs() {
  console.log('Starting nightly jobs...');

  try {
    // 1. Update Question Difficulty Ratings (Phase 1.3)
    console.log('Updating question difficulty ratings...');
    await prisma.$executeRaw`
      INSERT INTO question_difficulty_ratings (question_id, total_attempts, total_correct, difficulty_score)
      SELECT
        question_id,
        COUNT(*) as total_attempts,
        COUNT(*) FILTER (WHERE "isCorrect" = TRUE) as total_correct,
        1.0 - (COUNT(*) FILTER (WHERE "isCorrect" = TRUE)::NUMERIC / NULLIF(COUNT(*), 0)) as difficulty_score
      FROM enriched_question_attempts
      GROUP BY question_id
      ON CONFLICT (question_id) DO UPDATE SET
        total_attempts = EXCLUDED.total_attempts,
        total_correct = EXCLUDED.total_correct,
        difficulty_score = EXCLUDED.difficulty_score,
        last_calculated_at = NOW();
    `;

    // 2. Refresh Peer Rankings (Phase 5.3 - doing it nightly for simplicity)
    console.log('Refreshing peer rankings...');
    await prisma.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY weekly_peer_rankings`;

    console.log('Nightly jobs completed successfully.');
  } catch (error) {
    console.error('Error running nightly jobs:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runJobs();
