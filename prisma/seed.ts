import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig, Pool } from '@neondatabase/serverless';
import ws from 'ws';

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.log("No DATABASE_URL found for seeding, skipping.");
    return;
  }

  neonConfig.webSocketConstructor = ws;
  const pool = new Pool({ connectionString: url });
  const adapter = new PrismaNeon(pool);
  const prisma = new PrismaClient({
    adapter,
    datasources: { db: { url } }
  });

  const flags = [
    { flagName: 'error_taxonomy', description: 'Classify errors into 5 types instead of weak/strong binary' },
    { flagName: 'adaptive_difficulty', description: 'IRT-based adaptive question selection for remedial tests' },
    { flagName: 'spaced_repetition', description: 'Ebbinghaus forgetting curve scheduling for topic reviews' },
    { flagName: 'consistency_score', description: 'Show Consistency Score alongside accuracy on dashboard' },
    { flagName: 'time_intelligence', description: 'Per-question time tracking and Speed Trap alerts' },
    { flagName: 'momentum_score', description: 'Momentum Score and daily decay retention mechanic' },
    { flagName: 'accuracy_streaks', description: 'Accuracy streak tracking per subject' },
    { flagName: 'peer_ranking', description: 'Anonymous weekly rank among similar users' },
    { flagName: 'score_predictor', description: 'Estimated exam score range prediction after 3+ mocks' },
  ];

  for (const flag of flags) {
    try {
      await (prisma as any).featureFlag.upsert({
        where: { flagName: flag.flagName },
        update: {},
        create: {
          flagName: flag.flagName,
          description: flag.description,
          isEnabled: false,
        },
      });
    } catch (e) {
      console.warn(`Could not seed flag ${flag.flagName}:`, e instanceof Error ? e.message : e);
    }
  }

  console.log('Seed: Feature flags processed');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
