import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Trophy,
  Users,
  Zap,
  Sparkles,
  Search
} from "lucide-react";
import Link from "next/link";
import Script from "next/script";

export const dynamic = 'force-dynamic';

async function getHomeStats() {
  try {
    const [testCount, questionCount, userCount, attemptCount] = await Promise.all([
      db.test.count(),
      db.question.count(),
      db.user.count(),
      db.attempt.count()
    ]);
    return { tests: testCount, questions: questionCount, users: userCount, attempts: attemptCount };
  } catch (err) {
    console.error("Home Page Stats Error:", err);
    return { tests: 0, questions: 0, users: 0, attempts: 0 };
  }
}

export default async function Home() {
  const stats = await getHomeStats();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "SCOREVAULT",
    "url": "https://tt-crju.onrender.com",
    "logo": "https://tt-crju.onrender.com/logo.png",
    "description": "India's most advanced competitive exam preparation platform with ML-driven analytics.",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Lucknow",
      "addressRegion": "UP",
      "addressCountry": "IN"
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 -z-10" />
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1 text-center lg:text-left space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 text-emerald-700 text-sm font-black uppercase tracking-widest animate-fade-in">
                <Sparkles size={16} /> The Future of Learning
              </div>
              <h1 className="text-6xl lg:text-8xl font-black tracking-tighter text-slate-900 leading-[0.9]">
                MASTER YOUR <br />
                <span className="text-emerald-600">EXAMS</span> WITH <br />
                INTELLIGENCE.
              </h1>
              <p className="text-xl text-slate-600 font-medium max-w-2xl leading-relaxed">
                Join thousands of students across India who are using SCOREVAULT&apos;s
                advanced ML-driven analytics to identify weaknesses and crush their goals.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button asChild size="lg" className="h-16 px-10 rounded-2xl text-lg font-black shadow-2xl shadow-emerald-200 group">
                  <Link href="/tests">
                    START PREPARING <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-16 px-10 rounded-2xl text-lg font-black border-2">
                  <Link href="/subjects">EXPLORE SUBJECTS</Link>
                </Button>
              </div>
            </div>

            <div className="flex-1 relative w-full max-w-xl">
               <div className="bg-white p-8 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.12)] border border-slate-100 relative z-10">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="font-black text-slate-800 uppercase tracking-widest text-xs">Live Dashboard</div>
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-red-400" />
                        <div className="w-2 h-2 rounded-full bg-amber-400" />
                        <div className="w-2 h-2 rounded-full bg-emerald-400" />
                      </div>
                    </div>
                    <div className="h-40 w-full bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                       <Zap className="text-emerald-500 h-12 w-12 animate-pulse" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <div className="text-2xl font-black text-emerald-600">92%</div>
                        <div className="text-xs font-black text-emerald-700/60 uppercase tracking-widest">Avg. Precision</div>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="text-2xl font-black text-slate-800">4.8x</div>
                        <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Faster Progress</div>
                      </div>
                    </div>
                  </div>
               </div>
               <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-200 rounded-full blur-3xl opacity-50 -z-10" />
               <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-50 -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-900 via-emerald-800 to-emerald-900 text-white overflow-hidden relative">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 text-center">
            <div className="space-y-2">
              <div className="text-6xl font-black tracking-tighter text-emerald-400">{stats.tests}+</div>
              <div className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Total Test Vaults</div>
            </div>
            <div className="space-y-2">
              <div className="text-6xl font-black tracking-tighter text-emerald-400">{stats.questions}+</div>
              <div className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Premium Questions</div>
            </div>
            <div className="space-y-2">
              <div className="text-6xl font-black tracking-tighter text-emerald-400">{stats.users}+</div>
              <div className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Ambitious Students</div>
            </div>
            <div className="space-y-2">
              <div className="text-6xl font-black tracking-tighter text-emerald-400">{stats.attempts}+</div>
              <div className="text-sm font-black uppercase tracking-[0.3em] text-slate-400">Attempts Tracked</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-32 bg-gradient-to-b from-white to-emerald-50/40">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-5xl font-black tracking-tighter text-slate-900 mb-20 uppercase">Built for Champions.</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="space-y-6">
              <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto">
                <Search className="h-10 w-10 text-emerald-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Smart Discovery</h3>
              <p className="text-slate-500 font-medium">Find tests categorized by exams or subjects. No more endless scrolling.</p>
            </div>
            <div className="space-y-6">
              <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center mx-auto">
                <Trophy className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Leaderboard Edge</h3>
              <p className="text-slate-500 font-medium">Compete with the best in India and see where you stand in real-time.</p>
            </div>
            <div className="space-y-6">
              <div className="w-20 h-20 bg-amber-100 rounded-3xl flex items-center justify-center mx-auto">
                <Users className="h-10 w-10 text-amber-600" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 tracking-tight">Community Driven</h3>
              <p className="text-slate-500 font-medium">Join a growing ecosystem of serious aspirants and educators.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32">
        <div className="container mx-auto px-6">
          <div className="bg-emerald-600 rounded-[4rem] p-16 md:p-24 text-center text-white relative overflow-hidden shadow-2xl shadow-emerald-200">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <CheckCircle2 size={300} strokeWidth={1} />
            </div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8 relative z-10 uppercase">
              READY TO SMASH <br />YOUR SCORE?
            </h2>
            <p className="text-xl md:text-2xl font-medium text-emerald-50 mb-12 max-w-2xl mx-auto opacity-80 relative z-10">
              Stop guessing and start measuring. Create your account today and unlock the full potential of SCOREVAULT.
            </p>
            <Button asChild size="lg" variant="secondary" className="h-20 px-16 rounded-3xl text-2xl font-black shadow-2xl relative z-10 group bg-white text-emerald-600 hover:bg-emerald-50 border-none transition-all hover:scale-105">
               <Link href="/register">JOIN NOW <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" /></Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ChevronRight({ className, ...props }: any) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="m9 18 6-6-6-6"/>
    </svg>
  );
}
