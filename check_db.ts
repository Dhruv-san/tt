import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const subjects = await prisma.subject.findMany();
  console.log("Subjects:", JSON.stringify(subjects, null, 2));

  const tests = await prisma.test.findMany({
    take: 5,
    include: { questions: true }
  });
  console.log("Tests:", JSON.stringify(tests, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
