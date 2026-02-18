export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ExamCategory } from "@prisma/client";
import { BookOpen, Award, Clock, Users, ArrowRight, CheckCircle2 } from "lucide-react";

const CATEGORIES = [
  { name: "UPSC CSE", id: ExamCategory.UPSC, desc: "Civil Services Exam", color: "from-blue-500 to-indigo-600" },
  { name: "SSC CGL", id: ExamCategory.SSC, desc: "Staff Selection Commission", color: "from-emerald-500 to-teal-600" },
  { name: "SSC CHSL", id: ExamCategory.SSC_CHSL, desc: "Combined Higher Secondary", color: "from-orange-500 to-red-600" },
  { name: "SSC MTS", id: ExamCategory.MTS, desc: "Multi-Tasking Staff", color: "from-pink-500 to-rose-600" },
  { name: "JEE Main", id: ExamCategory.JEE, desc: "Engineering Entrance", color: "from-purple-500 to-violet-600" },
];

export default async function HomePage() {
  let testCount = 0;
  let userCount = 0;

  try {
    testCount = await db.test.count();
    userCount = await db.user.count();
  } catch (e) {}

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden gradient-bg">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-6 border border-primary/20 animate-bounce">
              <CheckCircle2 className="h-4 w-4" />
              Trusted by {userCount}+ students
            </div>
            <h1 className="text-6xl md:text-7xl font-black mb-8 tracking-tighter leading-[0.9]">
              Cracking Exams <br />
              <span className="text-primary italic">Simplified.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto font-medium">
              The most comprehensive mock test platform for Indian competitive exams.
              Real patterns, real timers, real results.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="h-14 px-8 text-lg font-bold rounded-2xl shadow-xl shadow-primary/30" asChild>
                <Link href="/tests">Start Practice <ArrowRight className="ml-2 h-5 w-5" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-14 px-8 text-lg font-bold rounded-2xl bg-white/50" asChild>
                <Link href="/leaderboard">View Rankings</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="container mx-auto px-6 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {CATEGORIES.map((cat) => (
            <Link href={`/tests?category=${cat.id}`} key={cat.id} className="group">
              <Card className="h-full border-none shadow-xl group-hover:-translate-y-2 transition-all duration-300 overflow-hidden rounded-3xl">
                <div className={`h-2 w-full bg-gradient-to-r ${cat.color}`} />
                <CardHeader className="p-6">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-4 shadow-lg`}>
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl font-black group-hover:text-primary transition-colors">{cat.name}</CardTitle>
                  <CardDescription className="font-medium">{cat.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-24 container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mb-6">
              <Clock className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold mb-3 tracking-tight">Real-time Timers</h3>
            <p className="text-muted-foreground font-medium">Strictly mimic official exam constraints to build your speed and accuracy.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-6">
              <Award className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold mb-3 tracking-tight">Detailed Analysis</h3>
            <p className="text-muted-foreground font-medium">Get category-wise breakdown and performance metrics after every mock test.</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 mb-6">
              <Users className="h-8 w-8" />
            </div>
            <h3 className="text-2xl font-bold mb-3 tracking-tight">Peer Ranking</h3>
            <p className="text-muted-foreground font-medium">Compete with {userCount}+ students and see where you stand on the global leaderboard.</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-20">
        <div className="container mx-auto px-6 text-center text-white">
          <h2 className="text-4xl md:text-5xl font-black mb-6 tracking-tighter leading-tight">
            Ready to Ace Your Competitive <br className="hidden md:block" /> Exam Preparation?
          </h2>
          <Button size="lg" variant="secondary" className="h-14 px-10 text-lg font-black rounded-2xl" asChild>
            <Link href="/register">Get Started For Free</Link>
          </Button>
        </div>
      </section>

      <footer className="py-12 border-t bg-slate-50">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm font-medium">
          © {new Date().getFullYear()} ScoreVault Platform. Built for success.
        </div>
      </footer>
    </div>
  );
}
