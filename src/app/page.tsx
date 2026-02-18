export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { Award, Clock, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { ExamCategory } from "@prisma/client";

export default async function HomePage() {
  let testCount = 0;
  let userCount = 0;

  try {
    testCount = await db.test.count();
    userCount = await db.user.count();
  } catch (e) {}

  const FEATURED_EXAMS = [
    ExamCategory.UPSC,
    ExamCategory.SSC,
    ExamCategory.SSC_CHSL,
    ExamCategory.MTS,
    ExamCategory.JEE
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden gradient-bg">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-8 border border-primary/20 animate-bounce shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
              Trusted by {userCount}+ students
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-8 tracking-tighter leading-[0.85] text-slate-900">
              India's Premier <br />
              <span className="text-primary italic">Exam Vault.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto font-semibold leading-relaxed">
              Unlock your potential with ScoreVault. The most authentic mock test experience for UPSC, SSC, JEE and other national competitive exams.
            </p>
            <div className="flex flex-wrap justify-center gap-6 mb-20">
              <Button size="lg" className="h-16 px-10 text-xl font-black rounded-2xl shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all" asChild>
                <Link href="/tests">Start Practicing <ArrowRight className="ml-2 h-6 w-6" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-16 px-10 text-xl font-black rounded-2xl bg-white/50 backdrop-blur-sm border-2 active:scale-[0.98] transition-all" asChild>
                <Link href="/leaderboard">Leaderboard</Link>
              </Button>
            </div>

            {/* Exam Logo Cloud */}
            <div className="space-y-6">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Supported Examinations</p>
               <div className="flex flex-wrap justify-center gap-10 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
                  {FEATURED_EXAMS.map(id => {
                    const cat = EXAM_CATEGORIES[id];
                    const Icon = cat.icon;
                    return (
                      <div key={id} className="flex items-center gap-2">
                        <Icon className="h-6 w-6" />
                        <span className="font-black text-sm">{cat.name}</span>
                      </div>
                    )
                  })}
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Categories Section with "Logos" */}
      <section className="container mx-auto px-6 -mt-20 relative z-20 pb-20">
        <div className="mb-12 flex items-end justify-between px-4">
           <div>
             <h2 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">Popular Exam Categories</h2>
             <div className="h-1.5 w-20 bg-orange-500 rounded-full mt-2" />
           </div>
           <Link href="/tests" className="text-xs font-black text-primary uppercase tracking-widest hover:underline">View all tests</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {FEATURED_EXAMS.map((id) => {
            const cat = EXAM_CATEGORIES[id];
            const Icon = cat.icon;
            return (
              <Link href={`/tests?category=${id}`} key={id} className="group">
                <Card className="h-full border-none shadow-2xl group-hover:-translate-y-3 transition-all duration-500 overflow-hidden rounded-[2.5rem] bg-white">
                  <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                  <CardHeader className="p-10 flex flex-col items-center text-center">
                    {/* The "Logo" Container */}
                    <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-8 shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-500`}>
                      <Icon className="h-10 w-10" />
                    </div>
                    <CardTitle className="text-2xl font-black group-hover:text-primary transition-colors tracking-tight mb-2">{cat.name}</CardTitle>
                    <CardDescription className="font-bold text-slate-400 text-sm">{cat.desc}</CardDescription>

                    <div className="mt-8 p-3 rounded-full bg-slate-50 group-hover:bg-primary transition-colors duration-500">
                       <ArrowRight className="h-5 w-5 text-slate-300 group-hover:text-white" />
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Feature Showcase */}
      <section className="py-32 bg-slate-50 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="p-10 bg-white rounded-[3rem] shadow-xl border border-slate-100 flex flex-col items-center text-center group hover:bg-primary transition-all duration-700">
              <div className="w-20 h-20 rounded-3xl bg-blue-100 flex items-center justify-center text-blue-600 mb-8 group-hover:bg-white/20 group-hover:text-white transition-colors">
                <Clock className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tighter group-hover:text-white">Real-Exam Timers</h3>
              <p className="text-slate-500 font-bold group-hover:text-white/80">Every mock test is timed strictly to match official exam environments.</p>
            </div>
            <div className="p-10 bg-white rounded-[3rem] shadow-xl border border-slate-100 flex flex-col items-center text-center group hover:bg-emerald-500 transition-all duration-700">
              <div className="w-20 h-20 rounded-3xl bg-emerald-100 flex items-center justify-center text-emerald-600 mb-8 group-hover:bg-white/20 group-hover:text-white transition-colors">
                <Award className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tighter group-hover:text-white">Performance Score</h3>
              <p className="text-slate-500 font-bold group-hover:text-white/80">Instant results with detailed breakdown of correct and incorrect answers.</p>
            </div>
            <div className="p-10 bg-white rounded-[3rem] shadow-xl border border-slate-100 flex flex-col items-center text-center group hover:bg-orange-500 transition-all duration-700">
              <div className="w-20 h-20 rounded-3xl bg-orange-100 flex items-center justify-center text-orange-600 mb-8 group-hover:bg-white/20 group-hover:text-white transition-colors">
                <Users className="h-10 w-10" />
              </div>
              <h3 className="text-2xl font-black mb-4 tracking-tighter group-hover:text-white">National Ranking</h3>
              <p className="text-slate-500 font-bold group-hover:text-white/80">Compete with {userCount}+ students and secure your spot on the leaderboard.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Professional CTA */}
      <section className="relative py-32 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 opacity-20">
           <div className="absolute top-0 left-0 w-96 h-96 bg-primary rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2" />
           <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500 rounded-full blur-[100px] translate-x-1/2 translate-y-1/2" />
        </div>
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter text-white leading-none">
            Your Success <br /> Starts <span className="text-orange-500">Here.</span>
          </h2>
          <p className="text-slate-400 text-xl font-bold mb-12 max-w-xl mx-auto">Join India's fastest growing student community for competitive exam prep.</p>
          <Button size="lg" variant="secondary" className="h-16 px-12 text-xl font-black rounded-2xl bg-white text-slate-900 hover:bg-slate-100 shadow-2xl active:scale-[0.98] transition-all" asChild>
            <Link href="/register">Create Your Account</Link>
          </Button>
        </div>
      </section>

      <footer className="py-16 border-t bg-white">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 text-2xl font-black text-slate-800">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-xs">SV</span>
            SCORE<span className="text-orange-500">VAULT</span>
          </div>
          <div className="text-slate-400 font-black text-[10px] uppercase tracking-[0.4em]">
            © {new Date().getFullYear()} ScoreVault Platform. Empowering Aspirants.
          </div>
          <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-600">
             <Link href="/tests" className="hover:text-primary">Tests</Link>
             <Link href="/pyqs" className="hover:text-primary">PYQs</Link>
             <Link href="/leaderboard" className="hover:text-primary">Rankings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
