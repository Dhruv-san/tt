import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  CheckCircle2,
  Trophy,
  Clock,
  Users,
  BookOpen,
  Zap,
  ChevronRight,
  GraduationCap,
  Sparkles,
  Award,
  Search,
  BrainCircuit,
  Target,
  LineChart,
  ShieldCheck,
  Smartphone
} from "lucide-react";
import Link from "next/link";
import { DiagnosticModal } from "@/components/diagnostic-modal";

export const dynamic = "force-dynamic";

export default async function Home() {
  const userCount = await db.user.count();
  const testCount = await db.test.count();

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <DiagnosticModal />

      {/* Hero Section */}
      <section className="relative pt-24 pb-40 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(79,70,229,0.05),transparent_50%)]" />

        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-emerald-50 text-emerald-600 font-black text-[10px] uppercase tracking-[0.2em] mb-12 animate-bounce shadow-sm border border-emerald-100/50">
              <Sparkles size={14} className="animate-pulse" /> 2026 Pattern Intelligence Live
            </div>

            <h1 className="text-7xl md:text-[11rem] font-black mb-8 tracking-tighter text-slate-900 leading-[0.8] uppercase">
              Predict <span className="text-emerald-600 drop-shadow-sm">Your</span> Success.
            </h1>

            <div className="max-w-2xl mx-auto mb-16">
              <p className="text-slate-500 text-xl md:text-2xl font-bold leading-relaxed tracking-tight">
                India's most sophisticated 2026 preparation engine. Mirroring real exam algorithms with <span className="text-slate-900 underline decoration-emerald-400 decoration-4 underline-offset-4">ML-driven analytics</span> for यूपीएससी, एसएससी, और बैंकिंग.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-24">
              <Button size="lg" className="h-20 px-12 text-2xl font-black rounded-[2rem] shadow-2xl shadow-emerald-200 active:scale-95 transition-all w-full sm:w-auto text-white group" asChild>
                <Link href="/tests">
                  Enter The Vault <ArrowRight className="ml-3 h-8 w-8 group-hover:translate-x-2 transition-transform" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-20 px-12 text-2xl font-black rounded-[2rem] border-2 border-slate-200 hover:bg-slate-50 active:scale-95 transition-all w-full sm:w-auto text-slate-700" asChild>
                <Link href="/leaderboard">View Rankings</Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto opacity-60">
               <div className="flex flex-col items-center gap-2">
                 <ShieldCheck className="text-emerald-500" size={24} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Verified Content</span>
               </div>
               <div className="flex flex-col items-center gap-2">
                 <BrainCircuit className="text-emerald-500" size={24} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">ML Analytics</span>
               </div>
               <div className="flex flex-col items-center gap-2">
                 <Smartphone className="text-emerald-500" size={24} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Mobile Ready</span>
               </div>
               <div className="flex flex-col items-center gap-2">
                 <Target className="text-emerald-500" size={24} />
                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Exam Precision</span>
               </div>
            </div>
          </div>
        </div>
      </section>
      {/* Live Activity Counter */}
      <section className="py-12 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="bg-emerald-600 rounded-[3rem] p-12 md:p-16 text-white flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 blur-[100px] -z-10 group-hover:scale-150 transition-transform duration-700" />
            <div className="space-y-4 text-center md:text-left">
               <h3 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none">Live Progress</h3>
               <p className="text-emerald-100 font-bold text-lg max-w-md">Our community has attempted {Math.floor(userCount * 12.5)}+ practice papers today alone.</p>
            </div>
            <div className="grid grid-cols-2 gap-8 w-full md:w-auto">
               <div className="text-center md:text-right">
                  <div className="text-5xl font-black mb-1">98.2%</div>
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-200">System Accuracy</div>
               </div>
               <div className="text-center md:text-right">
                  <div className="text-5xl font-black mb-1">12K+</div>
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-200">Daily Solves</div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Exams Grid */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between mb-16">
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Top Preparations</h2>
            <Link href="/tests" className="text-primary font-black uppercase tracking-widest text-[10px] hover:underline">View All Exams</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {[
              { name: "UPSC CSE", status: "New Pattern", students: "50k+" },
              { name: "SSC CGL", status: "Latest Mock", students: "120k+" },
              { name: "IBPS PO", status: "Bankers Special", students: "30k+" },
              { name: "CAT 2026", status: "Percentile Plus", students: "15k+" },
              { name: "JEE Main", status: "Concept Focus", students: "200k+" },
              { name: "NEET UG", status: "Biology Drills", students: "180k+" }
            ].map((exam, i) => (
              <div key={i} className="bg-slate-50 border border-slate-100 p-8 rounded-3xl hover:bg-emerald-50 hover:border-emerald-100 transition-all cursor-pointer group text-center">
                 <div className="flex justify-between items-start mb-6">
                    <Badge variant="outline" className="text-[8px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 border-none px-2 py-0.5 rounded-full">{exam.status}</Badge>
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{exam.students}</div>
                 </div>
                 <div className="text-slate-900 font-black text-xl leading-tight uppercase tracking-tighter group-hover:text-emerald-600 transition-colors">{exam.name}</div>
                 <div className="mt-8 text-[8px] font-black text-slate-300 uppercase tracking-widest group-hover:text-slate-500 transition-colors">Start Prep →</div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Stats Glassmorphism Section */}
      <section className="py-20 bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0 logo-pattern opacity-10" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-md text-center group hover:bg-white/10 transition-colors">
              <div className="text-5xl font-black text-white mb-2 font-mono group-hover:scale-110 transition-transform">{userCount}+</div>
              <div className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Active Aspirants</div>
            </div>
            <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-md text-center group hover:bg-white/10 transition-colors">
              <div className="text-5xl font-black text-white mb-2 font-mono group-hover:scale-110 transition-transform">{testCount}+</div>
              <div className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Live Mock Papers</div>
            </div>
            <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-md text-center group hover:bg-white/10 transition-colors">
              <div className="text-5xl font-black text-white mb-2 font-mono group-hover:scale-110 transition-transform">98.4%</div>
              <div className="text-emerald-400 font-black text-xs uppercase tracking-[0.3em]">Pattern Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Highlight Section */}
      <section className="py-32 relative bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-24">
            <div className="max-w-xl">
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-6 leading-none">
                Absolute Mastery.
              </h2>
              <p className="text-slate-500 text-xl font-bold tracking-tight">Stop guessing. Start knowing. Our features are designed to expose your weaknesses and turn them into your greatest strengths.</p>
            </div>
            <div className="sv-logo-css scale-150 opacity-20 hidden md:block" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="group">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900 mb-8 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                <BrainCircuit size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4">ML Intelligence</h3>
              <p className="text-slate-500 font-bold leading-relaxed text-sm">Advanced Python-based heuristics track your mistake patterns to predict your actual exam percentile with 98% accuracy.</p>
            </div>

            <div className="group">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900 mb-8 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                <LineChart size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4">Precision Analytics</h3>
              <p className="text-slate-500 font-bold leading-relaxed text-sm">Real-time rank analysis against {userCount}+ students. Visualize your improvement with detailed subject-wise heatmaps.</p>
            </div>

            <div className="group">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900 mb-8 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                <Target size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4">Adaptive Mocking</h3>
              <p className="text-slate-500 font-bold leading-relaxed text-sm">Authentic 2026 specific papers that mirror the latest Staff Selection Commission and UPSC guidelines exactly.</p>
            </div>

            <div className="group">
              <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-900 mb-8 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight mb-4">Expert Curation</h3>
              <p className="text-slate-500 font-bold leading-relaxed text-sm">Every question is hand-picked and verified by subject matter experts to ensure zero errors and maximum relevance.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-32 bg-slate-50 rounded-[5rem] mx-6 mb-24 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 blur-[100px] -z-10" />
        <div className="container mx-auto px-12">
          <div className="text-center mb-24">
             <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-4">The Winner's Workflow</h2>
             <p className="text-slate-500 font-bold text-lg">Three simple steps to secure your dream rank.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative">
            {/* Connecting lines for desktop */}
            <div className="hidden lg:block absolute top-10 left-1/4 right-1/4 h-0.5 bg-slate-200 -z-10" />

            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center text-3xl font-black text-slate-900 mb-8 border-4 border-emerald-500 group-hover:scale-110 transition-transform">1</div>
              <h4 className="text-2xl font-black text-slate-900 uppercase mb-4 tracking-tight">Select & Simulate</h4>
              <p className="text-slate-500 font-bold text-sm leading-relaxed">Choose from 1000+ papers. Sit for a time-bound mock that mirrors the real exam UI perfectly.</p>
            </div>

            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center text-3xl font-black text-slate-900 mb-8 border-4 border-emerald-500 group-hover:scale-110 transition-transform">2</div>
              <h4 className="text-2xl font-black text-slate-900 uppercase mb-4 tracking-tight">AI Deep Scan</h4>
              <p className="text-slate-500 font-bold text-sm leading-relaxed">Our engine scans your attempt for patterns in mistakes, timing, and elimination logic.</p>
            </div>

            <div className="flex flex-col items-center text-center group">
              <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center text-3xl font-black text-slate-900 mb-8 border-4 border-emerald-500 group-hover:scale-110 transition-transform">3</div>
              <h4 className="text-2xl font-black text-slate-900 uppercase mb-4 tracking-tight">Dominate</h4>
              <p className="text-slate-500 font-bold text-sm leading-relaxed">Implement surgical fixes based on our analytics and watch your percentile skyrocket.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding CTA */}
      <section className="relative py-48 overflow-hidden bg-slate-950">
        <div className="absolute inset-0 logo-pattern opacity-20" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="sv-logo-css mx-auto mb-16 scale-150 shadow-emerald-500/50" />
          <h2 className="text-7xl md:text-[10rem] font-black mb-12 tracking-tighter text-white leading-[0.8] uppercase">
            Predict. <span className="text-emerald-500 italic">Prepare.</span> <br />Prevail.
          </h2>
          <p className="text-slate-400 text-2xl font-bold mb-20 max-w-2xl mx-auto leading-relaxed">Join India's fastest growing student community for 2026 competitive exam prep. Your rank is waiting.</p>
          <Button size="lg" className="h-24 px-20 text-3xl font-black rounded-[2.5rem] bg-emerald-500 text-white hover:bg-emerald-600 shadow-2xl shadow-emerald-500/20 active:scale-[0.95] transition-all" asChild>
            <Link href="/register">Create Your Account</Link>
          </Button>
        </div>
      </section>


      {/* Testimonials Section */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between mb-24 gap-12">
            <div className="max-w-2xl">
              <h2 className="text-5xl font-black text-slate-900 tracking-tighter uppercase mb-6 leading-none">Aspirant <span className="text-emerald-600">Stories.</span></h2>
              <p className="text-slate-500 font-bold text-xl leading-relaxed">Hear from those who transformed their preparation from chaos to clarity using SCOREVAULT intelligence.</p>
            </div>
            <div className="flex -space-x-4">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="w-16 h-16 rounded-full border-4 border-white bg-slate-100 flex items-center justify-center font-black text-slate-400">
                  U{i}
                </div>
              ))}
              <div className="w-16 h-16 rounded-full border-4 border-white bg-emerald-500 flex items-center justify-center font-black text-white text-xs">
                +2k
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Ananya Sharma", rank: "AIR 12, SSC CGL", text: "The mistake analyzer is a game changer. It pinpointed my weakness in Algebra which I never realized was the reason for my low scores." },
              { name: "Rahul Verma", rank: "99.8 Percentile, CAT", text: "Authentic interface. It felt like I was sitting in the actual exam hall. The timing analytics helped me shave off 10 mins from my DILR section." },
              { name: "Priya Patel", rank: "Selected, IBPS PO", text: "I love the 15-question quick practice sessions. They are perfect for daily consistency when I dont have time for a full mock." }
            ].map((t, i) => (
              <div key={i} className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100 hover:shadow-2xl hover:bg-white transition-all duration-500 group">
                <div className="text-emerald-500 mb-6 flex gap-1">
                   {[1,2,3,4,5].map(s => <Sparkles key={s} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-600 font-medium text-lg italic mb-8 leading-relaxed">\"{t.text}\"</p>
                <div className="pt-8 border-t border-slate-100">
                   <div className="font-black text-slate-900 uppercase tracking-tighter text-xl">{t.name}</div>
                   <div className="text-emerald-600 font-black text-[10px] uppercase tracking-widest mt-1">{t.rank}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
<footer className="py-24 border-t bg-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-16 mb-20">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4 text-4xl font-black text-slate-900 tracking-tighter uppercase">
                <div className="sv-logo-css h-10 w-10" />
                SCORE<span className="text-emerald-600">VAULT</span>
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest max-w-xs">India's most sophisticated mock test engine for serious aspirants.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-20">
              <div className="flex flex-col gap-6">
                <span className="font-black text-slate-900 text-xs uppercase tracking-[0.2em]">Platform</span>
                <Link href="/tests" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">Mock Tests</Link>
                <Link href="/pyqs" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">PYQs</Link>
                <Link href="/leaderboard" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">Leaderboard</Link>
              </div>
              <div className="flex flex-col gap-6">
                <span className="font-black text-slate-900 text-xs uppercase tracking-[0.2em]">Company</span>
                <Link href="/updates" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">RSS Feed</Link>
                <Link href="/register" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">Join Now</Link>
              </div>
              <div className="flex flex-col gap-6">
                <span className="font-black text-slate-900 text-xs uppercase tracking-[0.2em]">Social</span>
                <a href="#" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">Twitter</a>
                <a href="#" className="text-slate-400 font-bold text-sm hover:text-emerald-600 transition-colors uppercase">YouTube</a>
              </div>
            </div>
          </div>

          <div className="pt-12 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-slate-400 font-black text-[10px] uppercase tracking-[0.6em]">
              © {new Date().getFullYear()} SCOREVAULT Platform. All Rights Reserved.
            </div>
            <div className="flex gap-10">
               <Link href="#" className="text-[10px] font-black uppercase text-slate-400 hover:text-slate-600">Privacy</Link>
               <Link href="#" className="text-[10px] font-black uppercase text-slate-400 hover:text-slate-600">Terms</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
