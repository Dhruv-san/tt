import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Trophy,
  Users,
  Zap,
  Sparkles,
  Search,
  BarChart3,
  Rocket,
  Shield,
  Lightbulb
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
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Hero Section - Modern Dark Theme */}
      <section className="relative pt-32 pb-40 overflow-hidden">
        <div className="absolute inset-0 opacity-40">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500 rounded-full blur-3xl opacity-20" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl opacity-20" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="flex-1 text-center lg:text-left space-y-8">
              <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-black uppercase tracking-widest">
                <Rocket size={18} /> Next-Gen Learning Platform
              </div>
              
              <h1 className="text-7xl lg:text-8xl font-black tracking-tighter text-white leading-[0.95] drop-shadow-lg">
                DOMINATE YOUR <br />
                <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">EXAMS</span>
              </h1>
              
              <p className="text-xl text-slate-300 font-medium max-w-2xl leading-relaxed">
                Join India's elite exam warriors using SCOREVAULT's AI-powered analytics to identify blind spots, master concepts, and crush your competitive exams.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button asChild size="lg" className="h-16 px-10 rounded-2xl text-lg font-black shadow-2xl shadow-emerald-500/50 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 group">
                  <Link href="/tests">
                    START YOUR JOURNEY <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="h-16 px-10 rounded-2xl text-lg font-black border-2 border-slate-500 text-white hover:bg-slate-800">
                  <Link href="/subjects">EXPLORE SUBJECTS</Link>
                </Button>
              </div>
            </div>

            <div className="flex-1 relative w-full max-w-xl">
              <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 p-8 rounded-[2rem] shadow-2xl border border-slate-700/50 backdrop-blur-xl relative z-10">
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="font-black text-slate-300 uppercase tracking-widest text-xs">Live Analytics</div>
                    <div className="flex gap-1">
                      <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                  </div>
                  
                  <div className="h-40 w-full bg-slate-700/30 rounded-2xl flex items-center justify-center border border-slate-600/50">
                    <div className="text-center">
                      <BarChart3 className="text-emerald-400 h-12 w-12 animate-pulse mx-auto mb-2" />
                      <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Performance Tracking</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl border border-emerald-500/30">
                      <div className="text-2xl font-black text-emerald-400">92%</div>
                      <div className="text-xs font-black text-emerald-300/70 uppercase tracking-widest">Accuracy</div>
                    </div>
                    <div className="p-4 bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-2xl border border-blue-500/30">
                      <div className="text-2xl font-black text-blue-400">4.8x</div>
                      <div className="text-xs font-black text-blue-300/70 uppercase tracking-widest">Faster Growth</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500 rounded-full blur-3xl opacity-20 -z-10" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500 rounded-full blur-3xl opacity-20 -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section - Modern Cards */}
      <section className="py-24 bg-gradient-to-r from-slate-800 via-slate-800 to-slate-800 text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(15,159,99,0.3)_1px,transparent_1px)] bg-[size:40px_40px]" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-3 p-6 rounded-2xl bg-slate-700/30 border border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/50 transition-all">
              <div className="text-5xl font-black tracking-tighter text-emerald-400">{stats.tests}+</div>
              <div className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Test Vaults</div>
            </div>
            <div className="space-y-3 p-6 rounded-2xl bg-slate-700/30 border border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/50 transition-all">
              <div className="text-5xl font-black tracking-tighter text-blue-400">{stats.questions}+</div>
              <div className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Questions</div>
            </div>
            <div className="space-y-3 p-6 rounded-2xl bg-slate-700/30 border border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/50 transition-all">
              <div className="text-5xl font-black tracking-tighter text-cyan-400">{stats.users}+</div>
              <div className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Warriors</div>
            </div>
            <div className="space-y-3 p-6 rounded-2xl bg-slate-700/30 border border-slate-600/50 backdrop-blur-sm hover:bg-slate-700/50 transition-all">
              <div className="text-5xl font-black tracking-tighter text-purple-400">{stats.attempts}+</div>
              <div className="text-sm font-black uppercase tracking-[0.2em] text-slate-400">Attempts</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section - Modern Grid */}
      <section className="py-32 bg-slate-900">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-5xl font-black tracking-tighter text-white mb-8 uppercase">Engineered for Excellence</h2>
          <p className="text-slate-400 font-medium text-lg mb-20 max-w-2xl mx-auto">Everything you need to ace your exams, powered by cutting-edge AI</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-emerald-500/50 transition-all group">
              <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-emerald-500/30 transition-all">
                <Search className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-black text-white tracking-tight mb-3">Smart Discovery</h3>
              <p className="text-slate-400 font-medium text-sm">Find exactly what you need with intelligent categorization</p>
            </div>
            
            <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-blue-500/50 transition-all group">
              <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-blue-500/30 transition-all">
                <BarChart3 className="h-7 w-7 text-blue-400" />
              </div>
              <h3 className="text-xl font-black text-white tracking-tight mb-3">Deep Analytics</h3>
              <p className="text-slate-400 font-medium text-sm">Track progress with AI-powered performance insights</p>
            </div>
            
            <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-purple-500/50 transition-all group">
              <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-purple-500/30 transition-all">
                <Trophy className="h-7 w-7 text-purple-400" />
              </div>
              <h3 className="text-xl font-black text-white tracking-tight mb-3">Leaderboards</h3>
              <p className="text-slate-400 font-medium text-sm">Compete with the best and climb the rankings</p>
            </div>
            
            <div className="p-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-cyan-500/50 transition-all group">
              <div className="w-14 h-14 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:bg-cyan-500/30 transition-all">
                <Shield className="h-7 w-7 text-cyan-400" />
              </div>
              <h3 className="text-xl font-black text-white tracking-tight mb-3">Secure & Reliable</h3>
              <p className="text-slate-400 font-medium text-sm">Enterprise-grade security for your data</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - Modern Gradient */}
      <section className="py-32 bg-slate-900">
        <div className="container mx-auto px-6">
          <div className="relative overflow-hidden rounded-[3rem] p-16 md:p-24 text-center text-white shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-cyan-600 to-blue-600 opacity-90" />
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 p-8">
                <CheckCircle2 size={300} strokeWidth={1} className="opacity-10" />
              </div>
            </div>
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none mb-8 uppercase">
                Ready to Transform <br />Your Future?
              </h2>
              <p className="text-xl md:text-2xl font-medium text-white/90 mb-12 max-w-2xl mx-auto opacity-90">
                Join thousands of successful students who've already cracked their exams with SCOREVAULT.
              </p>
              <Button asChild size="lg" className="h-20 px-16 rounded-3xl text-2xl font-black shadow-2xl relative z-10 group bg-white text-emerald-600 hover:bg-slate-100 border-none transition-all hover:scale-105">
                <Link href="/register">GET STARTED FREE <ChevronRight className="ml-2 group-hover:translate-x-1 transition-transform" /></Link>
              </Button>
            </div>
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
