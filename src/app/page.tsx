export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { Award, Clock, Users, ArrowRight, CheckCircle2 } from "lucide-react";
import { ExamCategory } from "@prisma/client";

export default async function HomePage() {
  let userCount = 0;

  try {
    userCount = await db.user.count();
  } catch (e) {
    userCount = 1000; // Fallback
  }

  const FEATURED_EXAMS = [
    ExamCategory.UPSC,
    ExamCategory.SSC,
    ExamCategory.SSC_CHSL,
    ExamCategory.MTS,
    ExamCategory.JEE
  ];

  return (
    <div className="flex flex-col min-h-screen container-dots">
      {/* Hero Section */}
      <section className="relative pt-24 pb-40 overflow-hidden gradient-bg">
        <div className="absolute inset-0 logo-pattern opacity-20" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white shadow-xl text-primary text-[10px] font-black uppercase tracking-[0.3em] mb-12 border border-slate-100 animate-bounce">
              <CheckCircle2 className="h-4 w-4" />
              Trusted by {userCount}+ students
            </div>
            <h1 className="text-7xl md:text-[9rem] font-black mb-10 tracking-tighter leading-[0.8] text-slate-900">
              India's <span className="text-primary italic">Best</span> <br />
              Exam Vault.
            </h1>
            <p className="text-2xl text-slate-600 mb-16 max-w-2xl mx-auto font-semibold leading-relaxed">
              Unlock your potential with ScoreVault. The most authentic mock test experience for UPSC, SSC, JEE and other national competitive exams.
            </p>
            <div className="flex flex-wrap justify-center gap-8 mb-24">
              <Button size="lg" className="h-20 px-12 text-2xl font-black rounded-[2rem] shadow-2xl shadow-primary/40 active:scale-[0.95] transition-all bg-primary" asChild>
                <Link href="/tests">Start Practicing <ArrowRight className="ml-3 h-8 w-8" /></Link>
              </Button>
              <Button size="lg" variant="outline" className="h-20 px-12 text-2xl font-black rounded-[2rem] bg-white/50 backdrop-blur-md border-4 border-white active:scale-[0.95] transition-all" asChild>
                <Link href="/leaderboard">Leaderboard</Link>
              </Button>
            </div>

            {/* Exam Logo Cloud */}
            <div className="space-y-8">
               <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.5em]">Supported Examinations</p>
               <div className="flex flex-wrap justify-center gap-12 opacity-70 transition-all duration-1000">
                  {FEATURED_EXAMS.map(id => {
                    const cat = EXAM_CATEGORIES[id as keyof typeof EXAM_CATEGORIES];
                    const Icon = cat.icon;
                    return (
                      <div key={id} className="flex items-center gap-3">
                        <Icon className="h-8 w-8" />
                        <span className="font-black text-sm tracking-tighter">{cat.name}</span>
                      </div>
                    )
                  })}
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Categories Section */}
      <section className="container mx-auto px-6 -mt-32 relative z-20 pb-32">
        <div className="mb-16 flex items-end justify-between px-8">
           <div>
             <div className="sv-logo-css mb-4" />
             <h2 className="text-4xl font-black text-slate-800 tracking-tighter uppercase">Popular Categories</h2>
             <div className="h-2 w-24 bg-orange-500 rounded-full mt-3" />
           </div>
           <Link href="/tests" className="text-sm font-black text-primary uppercase tracking-[0.2em] hover:underline flex items-center gap-2">
             View Library <ArrowRight className="h-4 w-4" />
           </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {FEATURED_EXAMS.map((id) => {
            const cat = EXAM_CATEGORIES[id as keyof typeof EXAM_CATEGORIES];
            const Icon = cat.icon;
            return (
              <Link href={`/tests?category=${id}`} key={id} className="group">
                <div className="h-full shadow-2xl group-hover:-translate-y-4 transition-all duration-700 overflow-hidden rounded-[3.5rem] bg-white shadow-xl relative flex flex-col">
                  <div className="absolute inset-0 logo-pattern opacity-0 group-hover:opacity-20 transition-opacity" />
                  <div className={`h-4 w-full bg-gradient-to-r ${cat.color}`} />
                  <div className="p-12 flex flex-col items-center text-center relative z-10 flex-1">
                    <div className={`w-24 h-24 rounded-[2.5rem] bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-10 shadow-2xl rotate-6 group-hover:rotate-0 transition-all duration-700`}>
                      <Icon className="h-12 w-12 block" />
                    </div>
                    <div className="text-3xl font-black group-hover:text-primary transition-colors tracking-tighter mb-3 leading-none text-slate-800">{cat.name}</div>
                    <div className="font-bold text-slate-400 text-sm leading-relaxed">{cat.desc}</div>

                    <div className="mt-auto pt-12">
                      <div className="p-4 rounded-[1.5rem] bg-slate-50 group-hover:bg-primary transition-all duration-500 shadow-inner group-hover:shadow-lg group-hover:shadow-primary/20">
                         <ArrowRight className="h-6 w-6 text-slate-300 group-hover:text-white" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Feature Showcase */}
      <section className="py-40 bg-white shadow-xl relative overflow-hidden border-y border-slate-50">
        <div className="absolute top-0 right-0 w-1/2 h-full logo-pattern opacity-5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-20">
            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-primary transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-primary mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Clock className="h-12 w-12" />
              </div>
              <h3 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">Timed Exams</h3>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Every mock test is timed strictly to match official exam environments.</p>
            </div>

            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-emerald-500 transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-emerald-500 mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Award className="h-12 w-12" />
              </div>
              <h3 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">Live Analytics</h3>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Instant results with detailed breakdown of correct and incorrect answers.</p>
            </div>

            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-orange-500 transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-orange-500 mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Users className="h-12 w-12" />
              </div>
              <h3 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">Global Rank</h3>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Compete with {userCount}+ students and secure your spot on the leaderboard.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding CTA */}
      <section className="relative py-40 overflow-hidden bg-slate-950">
        <div className="absolute inset-0 logo-pattern opacity-20" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="sv-logo-css mx-auto mb-12 scale-150 shadow-primary/50" />
          <h2 className="text-6xl md:text-8xl font-black mb-10 tracking-tighter text-white leading-none uppercase">
            Join the <span className="text-orange-500 italic">Winners.</span>
          </h2>
          <p className="text-slate-400 text-2xl font-bold mb-16 max-w-2xl mx-auto leading-relaxed">Join India's fastest growing student community for competitive exam prep.</p>
          <Button size="lg" variant="secondary" className="h-20 px-16 text-2xl font-black rounded-[2rem] bg-white shadow-xl text-slate-900 hover:bg-slate-100 shadow-2xl active:scale-[0.95] transition-all" asChild>
            <Link href="/register">Create Your Account</Link>
          </Button>
        </div>
      </section>

      <footer className="py-20 border-t bg-white shadow-xl">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex items-center gap-4 text-3xl font-black text-slate-800 tracking-tighter uppercase">
            <div className="sv-logo-css" />
            SCORE<span className="text-orange-500">VAULT</span>
          </div>
          <div className="text-slate-400 font-black text-[10px] uppercase tracking-[0.6em]">
            © {new Date().getFullYear()} ScoreVault Platform. Empowering Aspirants.
          </div>
          <div className="flex gap-12 text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
             <Link href="/tests" className="hover:text-primary transition-colors">Library</Link>
             <Link href="/pyqs" className="hover:text-primary transition-colors">PYQs</Link>
             <Link href="/leaderboard" className="hover:text-primary transition-colors">Rankings</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
