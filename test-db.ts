import { PrismaClient } from '@prisma/client'

async function main() {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: "postgresql://neondb_owner:npg_pkaiHOCR5d4f@ep-dawn-grass-ai6d7ev1-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
      }
    }
  })

  try {
    console.log('Testing connection...')
    const userCount = await prisma.user.count()
    console.log(`Connection successful. User count: ${userCount}`)
  } catch (e) {
    console.error('Connection failed:', e)
  } finally {
    await prisma.$disconnect()
  }
}

main()
