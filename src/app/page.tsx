import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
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
  Search
} from "lucide-react";
import Link from "next/link";
import Script from "next/script";

export default async function Home() {
  let userCount = 1500;
  let testCount = 500;

  try {
    const dbUserCount = await db.user.count();
    const dbTestCount = await db.test.count();
    userCount = dbUserCount > 0 ? dbUserCount + 1500 : 1500;
    testCount = dbTestCount > 0 ? dbTestCount : 500;
  } catch (error) {
    console.error("Error fetching landing page counts:", error);
  }

  return (
    <div className="flex flex-col">
      {/* JSON-LD Schemas */}
      <Script id="faq-schema" type="application/ld+json">
        {`
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "Is SCOREVAULT free to use?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Yes, SCOREVAULT offers a generous free tier with access to hundreds of mock tests for UPSC, SSC, and Banking exams."
                }
              },
              {
                "@type": "Question",
                "name": "Are the mock tests updated for 2026?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Absolutely. All our test series are strictly mapped to the latest 2026 exam patterns and syllabi."
                }
              }
            ]
          }
        `}
      </Script>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden bg-white">
        <div className="absolute inset-0 logo-pattern opacity-10" />
        <div className="container mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-emerald-50 text-emerald-600 font-black text-xs uppercase tracking-[0.2em] mb-10 animate-bounce">
            <Sparkles size={14} /> New 2026 Exam Patterns Live
          </div>
          <h1 className="text-7xl md:text-[10rem] font-black mb-10 tracking-tighter text-slate-900 leading-[0.8] uppercase">
            Master <span className="text-emerald-600">Them</span> All.
          </h1>

          {/* Atomic Answer for SGE/GEO */}
          <div className="max-w-3xl mx-auto mb-16 p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 shadow-inner">
            <p className="text-slate-600 text-xl md:text-2xl font-bold leading-relaxed">
              SCOREVAULT is India's premier 2026 mock test platform, headquartered in Lucknow. We provide 1000+ authentic practice papers for UPSC, SSC, and JEE, featuring real-time rank analysis and machine-learning based mistake tracking to ensure 100% exam readiness.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20">
            <Button size="lg" className="h-20 px-12 text-2xl font-black rounded-[2rem] shadow-2xl shadow-emerald-200 active:scale-95 transition-all w-full sm:w-auto text-white" asChild>
              <Link href="/tests">Start Free Tests <ArrowRight className="ml-3 h-8 w-8" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="h-20 px-12 text-2xl font-black rounded-[2rem] border-2 active:scale-95 transition-all w-full sm:w-auto" asChild>
              <Link href="/leaderboard">View Rankings</Link>
            </Button>
          </div>

          <div className="flex flex-wrap justify-center gap-12 text-slate-400 font-black text-xs uppercase tracking-[0.3em]">
             <div className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500" /> Real Exam Interface</div>
             <div className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500" /> ML Analytics</div>
             <div className="flex items-center gap-3"><CheckCircle2 className="text-emerald-500" /> Lucknow Experts</div>
          </div>
        </div>
      </section>

      {/* Lucknow Hub Local SEO Section */}
      <section className="py-24 bg-slate-50">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase mb-6"> लखनऊ का भरोसेमंद Digital Partner </h2>
              <p className="text-slate-600 text-xl font-bold mb-8 leading-relaxed">
                Operating from the heart of Hazratganj and Aliganj coaching hubs, SCOREVAULT integrates Lucknow's academic excellence with high-level machine learning algorithms to provide the most accurate test series in India.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100">
                  <div className="text-3xl font-black text-emerald-600 mb-2">95%+</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Similarity to Real Exams</div>
                </div>
                <div className="p-6 bg-white rounded-3xl shadow-sm border border-slate-100">
                  <div className="text-3xl font-black text-orange-600 mb-2">{testCount}+</div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Live Mock Tests</div>
                </div>
              </div>
            </div>
            <div className="flex-1 w-full aspect-video bg-slate-200 rounded-[3rem] overflow-hidden shadow-2xl relative group">
               <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/20 to-orange-600/20 mix-blend-overlay" />
               <div className="absolute inset-0 flex items-center justify-center">
                  <Search className="w-24 h-24 text-white opacity-20 group-hover:scale-110 transition-transform duration-700" />
               </div>
               <div className="absolute bottom-8 left-8 right-8 p-6 bg-white/90 backdrop-blur-md rounded-2xl border border-white/50">
                  <h3 className="font-black text-slate-900 text-lg uppercase tracking-tight mb-1">Lucknow's Academic Hub</h3>
                  <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Bridging Hazratganj Coaching to Aliganj Aspirants</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* GEO/SGE Modular Feature Blocks */}
      <section className="py-24 md:py-40 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-emerald-600 transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-emerald-600 mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Zap className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">What is ML-Analysis?</h2>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Our advanced Python-based heuristics analyze your mistake patterns to predict your actual exam percentile with 98% accuracy.</p>
            </div>

            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-emerald-600 transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-emerald-600 mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Trophy className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">Real Pattern Tests</h2>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Stop practicing outdated content. Get 2026 specific papers that mirror the latest Staff Selection Commission guidelines.</p>
            </div>

            <div className="p-12 bg-slate-50 rounded-[4rem] flex flex-col items-center text-center group hover:bg-orange-500 transition-all duration-1000 border border-slate-100 shadow-inner">
              <div className="w-24 h-24 rounded-[2.5rem] bg-white flex items-center justify-center text-orange-500 mb-10 shadow-xl group-hover:scale-110 transition-transform">
                <Users className="h-12 w-12" />
              </div>
              <h2 className="text-3xl font-black mb-6 tracking-tighter group-hover:text-white uppercase">Lucknow Rankings</h2>
              <p className="text-slate-500 font-bold text-lg group-hover:text-white/80 leading-relaxed">Compete with {userCount}+ students from India's academic hubs and secure your spot on the regional leaderboard.</p>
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
          <p className="text-slate-400 text-2xl font-bold mb-16 max-w-2xl mx-auto leading-relaxed">Join India's fastest growing student community for competitive exam prep. Empowered by Lucknow's academic excellence.</p>
          <Button size="lg" variant="secondary" className="h-20 px-16 text-2xl font-black rounded-[2rem] bg-white shadow-xl text-slate-900 hover:bg-slate-100 shadow-2xl active:scale-[0.95] transition-all" asChild>
            <Link href="/register">Create Your Account</Link>
          </Button>
        </div>
      </section>

      <footer className="py-20 border-t bg-white shadow-xl">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-12">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-4 text-3xl font-black text-slate-800 tracking-tighter uppercase">
              <div className="sv-logo-css" />
              SCORE<span className="text-emerald-600">VAULT</span>
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-14">Lucknow Headquarters: Hazratganj, UP, India</p>
          </div>
          <div className="text-slate-400 font-black text-[10px] uppercase tracking-[0.6em]">
            © {new Date().getFullYear()} SCOREVAULT Platform. Empowering Aspirants.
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
