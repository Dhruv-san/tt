import { db } from './src/lib/db.ts'

async function main() {
  try {
    const userCount = await db.user.count()
    console.log('User count:', userCount)
    process.exit(0)
  } catch (error) {
    console.error('Database connection failed:', error)
    process.exit(1)
  }
}

main()
