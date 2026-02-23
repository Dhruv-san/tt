import { db } from './src/lib/db';

async function test() {
  console.log("Attempting to connect to Neon via ScoreVault db helper...");
  try {
    const userCount = await db.user.count();
    console.log("✅ Connection Successful!");
    console.log("Current User Count:", userCount);

    const subjectCount = await db.subject.count();
    console.log("Current Subject Count:", subjectCount);

  } catch (err: any) {
    console.error("❌ Connection Failed!");
    console.error("Error Detail:", err.message || err);
    if (err.message && err.message.includes("DATABASE_URL")) {
      console.log("\n💡 SOLUTION: It seems your DATABASE_URL environment variable is missing or incorrect.");
    } else if (err.message && err.message.includes("PrismaClientKnownRequestError")) {
      console.log("\n💡 SOLUTION: This might be a schema out of sync. Try running 'npx prisma db push'.");
    }
    process.exit(1);
  }
}

test();
