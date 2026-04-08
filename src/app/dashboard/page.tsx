import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Target,
  User,
  Zap,
  Award,
  AlertCircle,
  ChevronRight,
  BookOpen,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] bg-slate-50 p-6">
         <div className="w-16 h-16 md:w-20 md:h-20 bg-emerald-100 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center mb-6 md:mb-8 text-emerald-600 shadow-inner">
           <User size={32} className="md:w-10 md:h-10" />
         </div>
         <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight uppercase mb-4 text-center">Identity Verification Required</h1>
         <p className="text-slate-500 font-bold mb-10 max-w-sm text-center text-sm md:text-base">You need to be logged in to access your precision analytics and performance vault.</p>
         <Button size="lg" className="h-14 md:h-16 px-10 md:px-12 text-lg md:text-xl font-black rounded-2xl bg-emerald-600 shadow-xl shadow-emerald-200" asChild>
           <Link href="/login">LOG IN TO VAULT</Link>
         </Button>
       </div>
     );
  }

  let user: any = null;
  try {
    const rawUser = await db.user.findUnique({
      where: { email: session.user.email },
      include: {
        attempts: {
          where: { completed: true },
          include: {
            test: true,
          },
          orderBy: { createdAt: "desc" },
        },
        weaknesses: {
          orderBy: { lastDetectedAt: "desc" },
          take: 5
        },
        questionAttempts: {
           include: {
             question: {
               select: { subject: true, topic: true, tagSerialNumber: true }
             }
           },
           orderBy: { createdAt: "desc" },
           take: 500 // Limit for performance
        }
      },
    });
    if (rawUser) {
      user = JSON.parse(JSON.stringify(rawUser));
    }
  } catch (error) {
    console.error("Dashboard DB error:", error);
  }

  if (!user) return null;

  // Calculate Rank
  const higherScoreCount = await db.user.count({
    where: { cumulativeScore: { gt: user.cumulativeScore } },
  });
  const currentRank = higherScoreCount + 1;

  // Granular Analytics Logic using QuestionAttempts
  const subjectStats: Record<string, { correct: number; total: number; attempts: Set<string> }> = {};

  user.questionAttempts.forEach((qa: any) => {
    const subject = qa.question?.subject;
    if (subject && subject !== "General" && subject !== "GENERAL") {
      if (!subjectStats[subject]) {
        subjectStats[subject] = { correct: 0, total: 0, attempts: new Set() };
      }
      subjectStats[subject].total += 1;
      if (qa.isCorrect) subjectStats[subject].correct += 1;
      subjectStats[subject].attempts.add(qa.testId);
    }
  });

  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts.size,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  const derivedWeaknesses = subjectPerformances
    .filter(p => p.accuracy < 50)
    .reverse()
    .slice(0, 5)
    .map(p => ({
      id: `derived-${p.subject}`,
      topic: p.subject,
      priority: "AUTO",
      lastDetectedAt: new Date().toISOString()
    }));

  const displayWeaknesses = user.weaknesses && user.weaknesses.length > 0
    ? user.weaknesses
    : derivedWeaknesses;

  const recommendedTopic = displayWeaknesses && displayWeaknesses.length > 0
    ? displayWeaknesses[0].topic
    : (subjectPerformances.length > 0 ? subjectPerformances[subjectPerformances.length - 1].subject : "General Awareness");

  return (
    <div className="min-h-screen bg-slate-50 py-6 md:py-12 px-4 md:px-10">
      <div className="max-w-7xl mx-auto space-y-8 md:space-y-12">
        {/* Profile Hero */}
        <div className="bg-white rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 shadow-2xl border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 md:w-64 md:h-64 bg-emerald-50 rounded-full -mr-24 -mt-24 md:-mr-32 md:-mt-32 transition-transform group-hover:scale-110" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-4 md:space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 md:w-16 md:h-16 bg-slate-900 rounded-2xl md:rounded-3xl flex items-center justify-center text-white text-2xl md:text-3xl font-black shadow-xl">
                  {user.name?.[0] || user.email?.[0]?.toUpperCase()}
                </div>
                <div>
                   <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight leading-none mb-1 md:mb-2 truncate max-w-[200px] md:max-w-md">
                     {user.name?.split(' ')[0] || 'Scholar'}
                   </h1>
                   <Badge className="bg-emerald-50 text-emerald-600 font-black text-[9px] md:text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-widest border-none">Pro Member</Badge>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 md:gap-x-6 gap-y-2">
                <div className="flex items-center gap-2 text-slate-400 font-black text-[9px] md:text-xs uppercase tracking-widest">
                  <Target size={12} className="text-emerald-500" />
                  Target: {user.targetExam?.replace('_', ' ') || 'General Prep'}
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-black text-[9px] md:text-xs uppercase tracking-widest">
                  <Award size={12} className="text-emerald-500" />
                  Rank: #{currentRank}
                </div>
              </div>
            </div>
            <Button className="h-14 md:h-16 px-6 md:px-10 rounded-xl md:rounded-2xl bg-slate-900 text-white font-black text-base md:text-lg hover:bg-slate-800 shadow-xl shadow-slate-200 shrink-0" asChild>
              <Link href="/tests">GO TO VAULT <ChevronRight className="ml-2 h-5 w-5" /></Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 md:gap-8">
          {/* Performance Heatmap */}
          <div className="lg:col-span-3 space-y-8 md:space-y-10">
            <Card className="border-none shadow-2xl rounded-[2rem] md:rounded-[2.5rem] bg-white overflow-hidden p-6 md:p-10">
               <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-10 gap-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight leading-none mb-1.5">Performance Analytics</h2>
                    <p className="text-slate-400 font-bold uppercase text-[8px] md:text-[9px] tracking-widest">Granular Precision Mapping</p>
                  </div>
                  <div className="flex items-center gap-3 bg-slate-50 px-4 md:px-5 py-2 md:py-2.5 rounded-xl border border-slate-100 self-start">
                    <div className="text-right">
                       <div className="text-xl md:text-2xl font-black text-slate-900 leading-none">{user.cumulativeScore.toFixed(0)}</div>
                       <div className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mt-1">Total Points</div>
                    </div>
                  </div>
               </div>

               <div className="space-y-6 md:space-y-8">
                 {subjectPerformances.length > 0 ? (
                   subjectPerformances.map((perf) => (
                     <div key={perf.subject} className="space-y-3 md:space-y-4">
                       <div className="flex justify-between items-end">
                         <div className="flex items-center gap-2.5">
                           <div className={`w-2 h-2 rounded-full ${perf.accuracy >= 70 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : perf.accuracy < 50 ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`} />
                           <span className="text-sm md:text-base font-black text-slate-800 uppercase tracking-tight truncate max-w-[150px] md:max-w-none">{perf.subject}</span>
                         </div>
                         <div className="text-right">
                            <span className="text-sm md:text-base font-black text-slate-900">{perf.accuracy.toFixed(1)}%</span>
                            <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{perf.attempts} Sets</div>
                         </div>
                       </div>
                       <Progress value={perf.accuracy} className="h-3 md:h-3.5 rounded-full bg-slate-50 border-none shadow-inner" />
                     </div>
                   ))
                 ) : (
                   <div className="py-16 text-center">
                     <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-slate-200">
                       <BarChart3 size={24} className="text-slate-200" />
                     </div>
                     <p className="text-slate-400 font-black uppercase tracking-widest text-[8px] md:text-[9px]">Analytics vault empty. Take your first test.</p>
                     <Button variant="outline" className="mt-6 h-12 px-6 rounded-xl border-2 border-slate-200 font-black text-slate-600 uppercase text-[9px] tracking-widest" asChild>
                       <Link href="/tests">Launch Mock Engine</Link>
                     </Button>
                   </div>
                 )}
               </div>
            </Card>

            {/* Streak & Level Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
               <Card className="border-none shadow-2xl rounded-[2rem] bg-white p-8">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mb-6">Daily Momentum</h3>
                  <div className="flex items-center gap-6 md:gap-8">
                    <div className="flex-1 text-center md:text-left">
                       <div className="text-4xl md:text-5xl font-black text-emerald-600 leading-none mb-1.5">{user.currentStreak}</div>
                       <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Active Streak</div>
                    </div>
                    <div className="w-px h-12 bg-slate-100" />
                    <div className="flex-1 text-center md:text-left">
                       <div className="text-4xl md:text-5xl font-black text-slate-900 leading-none mb-1.5">{user.longestStreak}</div>
                       <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Personal Best</div>
                    </div>
                  </div>
               </Card>
               <Card className="border-none shadow-2xl rounded-[2rem] bg-slate-900 text-white p-8 flex flex-col justify-between group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -mr-12 -mt-12 transition-transform group-hover:scale-150" />
                  <div className="relative z-10">
                    <h3 className="text-base font-black uppercase tracking-tight mb-1.5">Vault Level</h3>
                    <p className="text-slate-400 font-bold text-[8px] uppercase tracking-widest opacity-80">Academic status</p>
                  </div>
                  <div className="flex items-center justify-between mt-6 relative z-10">
                    <span className="text-4xl md:text-5xl font-black text-emerald-400">Lv.{user.level}</span>
                    <Zap className="text-emerald-400 fill-emerald-400 animate-pulse h-8 w-8 md:h-10 md:w-10" />
                  </div>
               </Card>
            </div>
          </div>

          {/* Precision Fixes Sidebar */}
          <div className="space-y-6 md:space-y-8">
            <Card className="border-none shadow-2xl rounded-[2rem] bg-white overflow-hidden">
               <div className="bg-rose-600 p-6 md:p-8 text-white">
                  <div className="flex items-center gap-3 mb-1.5">
                    <AlertCircle size={18} className="text-rose-200" />
                    <h3 className="text-base md:text-lg font-black uppercase tracking-tight">Weakness Log</h3>
                  </div>
                  <p className="text-rose-100 font-bold uppercase text-[8px] tracking-widest opacity-80">Precision Mapping</p>
               </div>
               <CardContent className="p-6 md:p-8 space-y-4">
                  {displayWeaknesses && displayWeaknesses.length > 0 ? (
                    displayWeaknesses.map((w: any) => (
                      <Link href={`/tests/practice?topic=${encodeURIComponent(w.topic)}`} key={w.id} className="block group">
                        <div className="p-4 md:p-5 rounded-2xl bg-rose-50 border border-rose-100 group-hover:bg-rose-100 transition-all cursor-pointer">
                          <div className="flex justify-between items-start mb-1.5">
                            <p className="font-black text-xs text-rose-900 uppercase tracking-tight line-clamp-2 min-h-[2.5rem]">{w.topic}</p>
                            <ChevronRight size={12} className="text-rose-300 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-rose-600 text-white font-black text-[7px] uppercase tracking-widest px-1.5 py-0.5 rounded-full border-none">
                              {w.priority}
                            </Badge>
                            <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Fix Detected</span>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-10 text-center">
                       <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mx-auto mb-4 border-2 border-emerald-100">
                         <Zap size={20} className="text-emerald-500" />
                       </div>
                       <p className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Clear Records</p>
                    </div>
                  )}
               </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[2rem] bg-emerald-600 text-white overflow-hidden p-8 text-center flex flex-col items-center group relative">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md group-hover:scale-110 transition-transform relative z-10 shadow-inner">
                 <BookOpen size={28} />
               </div>
               <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight mb-3 relative z-10">Mastery Loop</h3>
               <p className="text-emerald-50 font-bold text-[9px] uppercase tracking-[0.15em] leading-relaxed mb-8 opacity-90 relative z-10">
                 Recommended: {recommendedTopic}<br/>
                 15 CURATED QUESTIONS BASED ON DETECTED GAPS.
               </p>
               <Button variant="secondary" className="w-full h-14 rounded-xl bg-white text-emerald-600 font-black text-sm uppercase tracking-widest shadow-2xl shadow-black/10 hover:bg-emerald-50 relative z-10 active:scale-[0.98] transition-all" asChild>
                 <Link href={`/tests/practice?topic=${encodeURIComponent(recommendedTopic)}`}>LAUNCH FIX <ArrowRight size={18} className="ml-2" /></Link>
               </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
