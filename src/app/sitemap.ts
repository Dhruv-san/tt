import { MetadataRoute } from 'next'
import { db } from '@/lib/db'
import { EXAM_CATEGORIES } from '@/lib/constants'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://scorevault.co'

  // Static routes
  const staticRoutes = [
    '',
    '/tests',
    '/pyqs',
    '/subjects',
    '/leaderboard',
    '/updates',
    '/login',
    '/register',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1 : 0.8,
  }))

  // Dynamic Exam Categories from constants
  const categories = Object.keys(EXAM_CATEGORIES).map((cat) => ({
    url: `${baseUrl}/tests/${cat}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  let dynamicCategoryRoutes: any[] = []
  let subjectRoutes: any[] = []
  let testRoutes: any[] = []

  try {
    // Database-driven Exam Categories
    const dynamicExams = await db.exam.findMany({ select: { slug: true } })
    dynamicCategoryRoutes = dynamicExams.map((exam) => ({
      url: `${baseUrl}/tests/${exam.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }))

    // Database-driven Subjects
    const subjects = await db.subject.findMany({ select: { slug: true } })
    subjectRoutes = subjects.map((sub) => ({
      url: `${baseUrl}/subjects/${sub.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }))

    // Database-driven Tests
    const tests = await db.test.findMany({ select: { id: true } })
    testRoutes = tests.map((test) => ({
      url: `${baseUrl}/tests/paper/${test.id}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }))
  } catch (error) {
    console.error('Error generating dynamic sitemap routes:', error)
    // Fallback to empty arrays if DB is unavailable during build
  }

  return [
    ...staticRoutes,
    ...categories,
    ...dynamicCategoryRoutes,
    ...subjectRoutes,
    ...testRoutes,
  ]
}
