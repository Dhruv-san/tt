export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { ExamCategory } from "@prisma/client";
import { BookOpen, Award, Clock, Users, AlertTriangle } from "lucide-react";

const CATEGORIES = [
  { name: "UPSC", id: ExamCategory.UPSC, color: "bg-blue-500" },
  { name: "SSC", id: ExamCategory.SSC, color: "bg-green-500" },
  { name: "SSC CHSL", id: ExamCategory.SSC_CHSL, color: "bg-yellow-500" },
  { name: "MTS", id: ExamCategory.MTS, color: "bg-red-500" },
  { name: "JEE", id: ExamCategory.JEE, color: "bg-purple-500" },
];

export default async function HomePage() {
  let testCount = 0;
  let userCount = 0;
  let error = null;

  try {
    testCount = await db.test.count();
    userCount = await db.user.count();
  } catch (e) {
    console.error("Database connection error:", e);
    error = "Unable to connect to the database. Please check if your DATABASE_URL is correct.";
  }

  return (
    <div className="container mx-auto py-10 px-4">
      {error && (
        <div className="mb-8 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3 text-red-800">
          <AlertTriangle className="h-5 w-5" />
          <p>{error}</p>
        </div>
      )}

      {/* Hero Section */}
      <section className="text-center mb-16 py-12 bg-primary/5 rounded-3xl">
        <h1 className="text-5xl font-extrabold mb-4 tracking-tight">
          Master Your Exams with <span className="text-primary">TestPrep</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Join thousands of students preparing for UPSC, SSC, JEE and more.
          Take mock tests, practice pyqs and rank among your peers.
        </p>
        <div className="flex justify-center gap-8 text-sm font-medium">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span>{testCount}+ Tests</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <span>{userCount}+ Students</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <h2 className="text-3xl font-bold mb-8">Explore Categories</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-16">
        {CATEGORIES.map((cat) => (
          <Link href={`/tests?category=${cat.id}`} key={cat.id}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-t-4 border-t-primary">
              <CardHeader>
                <CardTitle>{cat.name}</CardTitle>
                <CardDescription>Mock tests & PYQs</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card>
          <CardHeader>
            <Clock className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Real Exam Experience</CardTitle>
            <CardDescription>Strictly mimic official exam patterns and timers.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <Award className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Global Ranking</CardTitle>
            <CardDescription>See where you stand among students nationwide.</CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <BookOpen className="h-10 w-10 text-primary mb-2" />
            <CardTitle>Subject-wise Practice</CardTitle>
            <CardDescription>Focus on your weak areas with targeted practice tests.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
