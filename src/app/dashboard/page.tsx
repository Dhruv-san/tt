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
       <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 p-6">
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

  // Analytics Logic
  const subjectStats: Record<string, { correct: number; total: number; attempts: number }> = {};

  user.attempts.forEach((attempt: any) => {
    const subject = attempt.test.subject;
    if (subject) {
      if (!subjectStats[subject]) {
        subjectStats[subject] = { correct: 0, total: 0, attempts: 0 };
      }
      subjectStats[subject].correct += attempt.correctCount;
      subjectStats[subject].total += (attempt.correctCount + attempt.incorrectCount);
      subjectStats[subject].attempts += 1;
    }
  });

  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  // Determine Recommended Topic
  const recommendedTopic = user.weaknesses && user.weaknesses[0]?.topic
    ? user.weaknesses[0].topic
    : subjectPerformances.length > 0
      ? subjectPerformances[subjectPerformances.length - 1].subject
      : "Mathematics";

  return (
    <div className="min-h-screen bg-slate-50 py-10 md:py-20 px-4 md:px-10">
      <div className="max-w-7xl mx-auto space-y-10 md:space-y-16">
        {/* Profile Hero */}
        <div className="bg-white rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-16 shadow-2xl border-none relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full -mr-32 -mt-32 transition-transform group-hover:scale-110" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-900 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-2xl">
                  {user.name?.[0] || user.email?.[0]?.toUpperCase()}
                </div>
                <div>
                   <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-none mb-2">Welcome, {user.name?.split(' ')[0] || 'Scholar'}</h1>
                   <Badge className="bg-emerald-50 text-emerald-600 font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-widest border-none">Pro Member</Badge>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest">
                  <Target size={14} className="text-emerald-500" />
                  Target: {user.targetExam?.replace('_', ' ') || 'General Prep'}
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-black text-[10px] md:text-xs uppercase tracking-widest">
                  <Award size={14} className="text-emerald-500" />
                  Global Rank: #{currentRank}
                </div>
              </div>
            </div>
            <Button className="h-16 md:h-20 px-8 md:px-10 rounded-2xl md:rounded-[2rem] bg-slate-900 text-white font-black text-lg md:text-xl hover:bg-slate-800 shadow-xl shadow-slate-200 shrink-0" asChild>
              <Link href="/tests">GO TO VAULT <ChevronRight className="ml-2" /></Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 md:gap-10">
          {/* Performance Heatmap */}
          <div className="lg:col-span-3 space-y-10">
            <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3.5rem] bg-white overflow-hidden p-8 md:p-12">
               <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 md:mb-12 gap-4">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-black text-slate-900 uppercase tracking-tight leading-none mb-2">Performance Analytics</h2>
                    <p className="text-slate-400 font-bold uppercase text-[9px] md:text-[10px] tracking-widest">Subject-wise precision mapping</p>
                  </div>
                  <div className="flex items-center gap-4 bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 self-start">
                    <div className="text-right">
                       <div className="text-2xl md:text-3xl font-black text-slate-900 leading-none">{user.cumulativeScore.toFixed(0)}</div>
                       <div className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mt-1">Total Points</div>
                    </div>
                  </div>
               </div>

               <div className="space-y-8 md:space-y-10">
                 {subjectPerformances.length > 0 ? (
                   subjectPerformances.map((perf) => (
                     <div key={perf.subject} className="space-y-4">
                       <div className="flex justify-between items-end">
                         <div className="flex items-center gap-3">
                           <div className={`w-2.5 h-2.5 rounded-full ${perf.accuracy >= 70 ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : perf.accuracy < 50 ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]'}`} />
                           <span className="text-base md:text-lg font-black text-slate-800 uppercase tracking-tight">{perf.subject}</span>
                         </div>
                         <div className="text-right">
                            <span className="text-base md:text-lg font-black text-slate-900">{perf.accuracy.toFixed(1)}%</span>
                            <div className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5">{perf.attempts} Sets Taken</div>
                         </div>
                       </div>
                       <Progress value={perf.accuracy} className="h-4 rounded-2xl bg-slate-50 border-none shadow-inner" />
                     </div>
                   ))
                 ) : (
                   <div className="py-20 text-center">
                     <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 border-dashed border-slate-200">
                       <BarChart3 size={32} className="text-slate-200" />
                     </div>
                     <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Analytics vault empty. Take your first test.</p>
                     <Button variant="outline" className="mt-8 h-14 px-8 rounded-xl border-2 border-slate-200 font-black text-slate-600 uppercase text-[10px] tracking-widest" asChild>
                       <Link href="/tests">Launch Mock Engine</Link>
                     </Button>
                   </div>
                 )}
               </div>
            </Card>

            {/* Streak & Level Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] bg-white p-10">
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-8">Daily Momentum</h3>
                  <div className="flex items-center gap-8">
                    <div className="flex-1 text-center md:text-left">
                       <div className="text-5xl font-black text-emerald-600 leading-none mb-2">{user.currentStreak}</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Streak</div>
                    </div>
                    <div className="w-px h-16 bg-slate-100 hidden md:block" />
                    <div className="flex-1 text-center md:text-left">
                       <div className="text-5xl font-black text-slate-900 leading-none mb-2">{user.longestStreak}</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Best Streak</div>
                    </div>
                  </div>
               </Card>
               <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] bg-slate-900 text-white p-10 flex flex-col justify-between group overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
                  <div className="relative z-10">
                    <h3 className="text-lg font-black uppercase tracking-tight mb-2">Vault Level</h3>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest opacity-80">Ranked Student status</p>
                  </div>
                  <div className="flex items-center justify-between mt-8 relative z-10">
                    <span className="text-5xl font-black text-emerald-400">Lv.{user.level}</span>
                    <Zap className="text-emerald-400 fill-emerald-400 animate-pulse" size={40} />
                  </div>
               </Card>
            </div>
          </div>

          {/* Precision Fixes Sidebar */}
          <div className="space-y-8 md:space-y-10">
            <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3.5rem] bg-white overflow-hidden">
               <div className="bg-rose-600 p-8 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertCircle size={20} className="text-rose-200" />
                    <h3 className="text-lg md:text-xl font-black uppercase tracking-tight">Weakness Log</h3>
                  </div>
                  <p className="text-rose-100 font-bold uppercase text-[9px] tracking-widest opacity-80">Targeted Deficit Tracking</p>
               </div>
               <CardContent className="p-8 space-y-4">
                  {user.weaknesses && user.weaknesses.length > 0 ? (
                    user.weaknesses.map((w: any) => (
                      <Link href={`/tests/practice?topic=${encodeURIComponent(w.topic)}`} key={w.id} className="block group">
                        <div className="p-5 rounded-2xl md:rounded-3xl bg-rose-50 border border-rose-100 group-hover:bg-rose-100 transition-all cursor-pointer">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-black text-xs md:text-sm text-rose-900 uppercase tracking-tight truncate">{w.topic}</p>
                            <ChevronRight size={14} className="text-rose-300 group-hover:translate-x-1 transition-transform shrink-0" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-rose-600 text-white font-black text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full border-none">
                              {w.priority}
                            </Badge>
                            <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">Precision Fix</span>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                       <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-emerald-100">
                         <Zap size={24} className="text-emerald-500" />
                       </div>
                       <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Clear Records</p>
                    </div>
                  )}
               </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3.5rem] bg-emerald-600 text-white overflow-hidden p-8 md:p-10 text-center flex flex-col items-center group relative">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className="w-20 h-20 bg-white/10 rounded-[2rem] flex items-center justify-center mb-8 backdrop-blur-md group-hover:scale-110 transition-transform relative z-10 shadow-inner">
                 <BookOpen size={32} />
               </div>
               <h3 className="text-2xl font-black uppercase tracking-tight mb-4 relative z-10">Mastery Loop</h3>
               <p className="text-emerald-50 font-bold text-[10px] uppercase tracking-[0.15em] md:tracking-[0.2em] leading-relaxed mb-10 opacity-90 relative z-10">
                 Recommended: {recommendedTopic}<br/>
                 15 CURATED QUESTIONS BASED ON DETECTED GAPS.
               </p>
               <Button variant="secondary" className="w-full h-14 md:h-16 rounded-xl md:rounded-2xl bg-white text-emerald-600 font-black text-base md:text-lg uppercase tracking-widest shadow-2xl shadow-black/10 hover:bg-emerald-50 relative z-10 active:scale-[0.98] transition-all" asChild>
                 <Link href={`/tests/practice?topic=${encodeURIComponent(recommendedTopic)}`}>LAUNCH FIX <ArrowRight size={20} className="ml-2" /></Link>
               </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
