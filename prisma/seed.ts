import { PrismaClient, ExamCategory, TestType, Role } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { Pool } from '@neondatabase/serverless'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
const adapter = new PrismaNeon(pool)
const prisma = new PrismaClient({ adapter: adapter as any })

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10)

  // Create Admin
  await prisma.user.upsert({
    where: { email: 'admin@testprep.com' },
    update: {},
    create: {
      email: 'admin@testprep.com',
      name: 'Admin User',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  })

  // Create Sample Tests
  const tests = [
    {
      title: 'UPSC Prelims Mock Test 1',
      category: ExamCategory.UPSC,
      type: TestType.MOCK_TEST,
      duration: 120,
      totalMarks: 200,
      questions: [
        {
          text: 'Which of the following is not a fundamental right in India?',
          options: ['Right to Equality', 'Right to Property', 'Right against Exploitation', 'Right to Freedom of Religion'],
          correctOption: 1,
          explanation: 'The Right to Property was removed from Fundamental Rights by the 44th Amendment Act, 1978.',
          marks: 2,
        },
        {
          text: 'The concept of "Directive Principles of State Policy" was borrowed from which country?',
          options: ['USA', 'Ireland', 'UK', 'France'],
          correctOption: 1,
          explanation: 'DPSP were borrowed from the Irish Constitution.',
          marks: 2,
        }
      ]
    },
    {
      title: 'SSC CGL Tier 1 Quantitative Aptitude',
      category: ExamCategory.SSC,
      type: TestType.SUBJECT_PRACTICE,
      duration: 60,
      totalMarks: 50,
      questions: [
        {
          text: 'The ratio of two numbers is 3:4 and their LCM is 120. The sum of the numbers is:',
          options: ['70', '35', '140', '105'],
          correctOption: 0,
          explanation: 'Let numbers be 3x and 4x. LCM(3x, 4x) = 12x. 12x = 120 => x = 10. Sum = 3x + 4x = 7x = 70.',
          marks: 2,
        }
      ]
    }
  ]

  for (const t of tests) {
    const { questions, ...testData } = t

    // Check if test already exists to prevent duplicates
    const existingTest = await prisma.test.findFirst({
      where: { title: testData.title }
    })

    if (!existingTest) {
      await prisma.test.create({
        data: {
          ...testData,
          questions: {
            create: questions
          }
        }
      })
      console.log(`Created test: ${testData.title}`)
    } else {
      console.log(`Test already exists: ${testData.title}`)
    }
  }

  console.log('Seed completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
