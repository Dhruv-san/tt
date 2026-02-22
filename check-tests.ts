import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const tests = await prisma.test.findMany()
  console.log(JSON.stringify(tests, null, 2))
}
main()
