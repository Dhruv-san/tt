import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const testId = 'cmna7k9490018c61q4ozqtzi2';

  const questions = await prisma.question.findMany({
    where: { testId }
  });

  console.log(`Found ${questions.length} questions for test ${testId}`);

  for (const q of questions) {
    let options: string[] = [];
    let correctOption = 0;

    if (q.text.includes("Digital Economy")) {
      options = ["Re-intermediation", "Channel integration", "Disintermediation", "Outsourcing"];
      correctOption = 2;
    } else if (q.text.includes("Customer Equity")) {
      options = ["Value Equity", "Brand Equity", "Relationship Equity", "Retention Equity"];
      correctOption = 0;
    } else if (q.text.includes("Postponement Strategy")) {
      options = ["Stable demand/Low variety", "Mass production", "High variety/Uncertain demand", "Local markets"];
      correctOption = 2;
    } else if (q.text.includes("Stochastic Model")) {
      options = ["Linear Model", "Deterministic Model", "Stochastic Model", "Static Model"];
      correctOption = 2;
    } else if (q.text.includes("John Dunlop")) {
      options = ["Mgmt/Employees/Customers", "Suppliers/Producers/Consumers", "Managers/Unions/Government", "Investors/Boards/Regulators"];
      correctOption = 2;
    }

    if (options.length > 0) {
      await prisma.question.update({
        where: { id: q.id },
        data: { options, correctOption }
      });
      console.log(`Updated question: ${q.text.substring(0, 30)}...`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
