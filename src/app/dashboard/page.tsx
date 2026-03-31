import { db } from "@/lib/db";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth-options";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Target,
  TrendingUp,
  TrendingDown,
  User,
  Zap,
  Award,
  AlertCircle,
  Clock,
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
         <div className="w-20 h-20 bg-emerald-100 rounded-[2rem] flex items-center justify-center mb-8">
           <User size={40} className="text-emerald-600" />
         </div>
         <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase mb-4">Identity Verification Required</h1>
         <p className="text-slate-500 font-bold mb-10 max-w-sm text-center">You need to be logged in to access your precision analytics and performance vault.</p>
         <Button size="lg" className="h-16 px-12 text-xl font-black rounded-2xl bg-emerald-600" asChild>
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
    const subject = attempt.test.subject || "General";
    if (!subjectStats[subject]) {
      subjectStats[subject] = { correct: 0, total: 0, attempts: 0 };
    }
    subjectStats[subject].correct += attempt.correctCount;
    subjectStats[subject].total += (attempt.correctCount + attempt.incorrectCount);
    subjectStats[subject].attempts += 1;
  });

  const subjectPerformances = Object.entries(subjectStats)
    .map(([subject, stats]) => ({
      subject,
      accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
      attempts: stats.attempts,
    }))
    .sort((a, b) => b.accuracy - a.accuracy);

  // Determine Practice Topic for Mastery Challenge
  const latestWeakness = user.weaknesses && user.weaknesses[0]?.topic;
  const bottomSubject = subjectPerformances.length > 0
    ? subjectPerformances[subjectPerformances.length - 1].subject
    : "General";
  const recommendedTopic = latestWeakness || bottomSubject;

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 md:px-8">
      <div className="container mx-auto max-w-7xl">
        {/* Profile & Target Header */}
        <div className="flex flex-col lg:flex-row gap-6 mb-12">
          <div className="flex-1 bg-white p-10 rounded-[3.5rem] shadow-xl border border-slate-100 flex flex-col md:flex-row items-center gap-8 group">
            <div className="w-24 h-24 rounded-[2.5rem] bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-500">
               <User size={48} />
            </div>
            <div className="flex-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none uppercase">{user.name}</h1>
                <Badge className="bg-emerald-600 text-white font-black text-[10px] px-2 py-0.5 rounded-full uppercase tracking-widest border-none">Pro</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4 justify-center md:justify-start">
                <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest">
                  <Target size={14} className="text-emerald-500" />
                  Target: {user.targetExam === 'OTHER' ? user.customExamName : user.targetExam?.replace('_', ' ') || 'None Set'}
                </div>
                <div className="flex items-center gap-2 text-slate-400 font-black text-xs uppercase tracking-widest">
                  <Award size={14} className="text-emerald-500" />
                  Global Rank: #{currentRank}
                </div>
              </div>
            </div>
            <Button className="h-20 px-8 rounded-[2rem] bg-slate-900 text-white font-black text-xl hover:bg-slate-800" asChild>
              <Link href="/tests">GO TO VAULT <ChevronRight className="ml-2" /></Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Performance Heatmap */}
          <div className="lg:col-span-3 space-y-8">
            <Card className="border-none shadow-2xl rounded-[3.5rem] bg-white overflow-hidden p-8 md:p-12">
               <div className="flex items-center justify-between mb-12">
                  <div>
                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight leading-none mb-2">Performance Analytics</h2>
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Subject-wise precision mapping</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                       <div className="text-3xl font-black text-slate-900 leading-none">{user.cumulativeScore.toFixed(0)}</div>
                       <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1">Total Score</div>
                    </div>
                  </div>
               </div>

               <div className="grid gap-10">
                 {subjectPerformances.length > 0 ? (
                   subjectPerformances.map((perf) => (
                     <div key={perf.subject} className="space-y-4">
                       <div className="flex justify-between items-end">
                         <div className="flex items-center gap-3">
                           <div className={`w-3 h-3 rounded-full ${perf.accuracy >= 70 ? 'bg-emerald-500' : perf.accuracy < 50 ? 'bg-rose-500' : 'bg-amber-500'}`} />
                           <span className="text-lg font-black text-slate-800 uppercase tracking-tight">{perf.subject}</span>
                         </div>
                         <div className="text-right">
                            <span className="text-lg font-black text-slate-900">{perf.accuracy.toFixed(1)}%</span>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{perf.attempts} Sets Taken</div>
                         </div>
                       </div>
                       <Progress value={perf.accuracy} className="h-5 rounded-2xl bg-slate-50 border-none shadow-inner" />
                     </div>
                   ))
                 ) : (
                   <div className="py-24 text-center">
                     <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border-2 border-dashed border-slate-200">
                       <BarChart3 size={40} className="text-slate-200" />
                     </div>
                     <p className="text-slate-400 font-black uppercase tracking-widest text-xs">Analytics vault empty. Take your first test.</p>
                     <Button variant="outline" className="mt-8 h-14 px-8 rounded-2xl border-2 border-slate-200 font-black text-slate-600 uppercase text-xs tracking-widest" asChild>
                       <Link href="/tests">Launch Mock Engine</Link>
                     </Button>
                   </div>
                 )}
               </div>
            </Card>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <Card className="border-none shadow-2xl rounded-[3rem] bg-white p-10">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-8">Daily Momentum</h3>
                  <div className="flex items-center gap-8">
                    <div className="flex-1">
                       <div className="text-5xl font-black text-emerald-600 leading-none mb-2">{user.currentStreak}</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Streak (Days)</div>
                    </div>
                    <div className="w-px h-16 bg-slate-100" />
                    <div className="flex-1">
                       <div className="text-5xl font-black text-slate-900 leading-none mb-2">{user.longestStreak}</div>
                       <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Longest Streak</div>
                    </div>
                  </div>
               </Card>
               <Card className="border-none shadow-2xl rounded-[3rem] bg-slate-900 text-white p-10 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">Vault Level</h3>
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Level Up Rewards</p>
                  </div>
                  <div className="flex items-center justify-between mt-10">
                    <span className="text-4xl font-black text-emerald-400">Lv.{user.level}</span>
                    <Zap className="text-emerald-400 fill-emerald-400" size={32} />
                  </div>
               </Card>
            </div>
          </div>

          {/* Precision Fixes Sidebar */}
          <div className="space-y-8">
            <Card className="border-none shadow-2xl rounded-[3.5rem] bg-white overflow-hidden">
               <div className="bg-rose-600 p-8 text-white">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertCircle size={20} className="text-rose-200" />
                    <h3 className="text-xl font-black uppercase tracking-tight">Weakness Log</h3>
                  </div>
                  <p className="text-rose-100 font-bold uppercase text-[9px] tracking-widest opacity-80">Deterministic Pattern Mapping</p>
               </div>
               <CardContent className="p-8 space-y-4">
                  {user.weaknesses && user.weaknesses.length > 0 ? (
                    user.weaknesses.map((w: any) => (
                      <Link href={`/tests/practice?topic=${encodeURIComponent(w.topic)}`} key={w.id} className="block group">
                        <div className="p-5 rounded-3xl bg-rose-50 border border-rose-100 group-hover:bg-rose-100 transition-all cursor-pointer">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-black text-sm text-rose-900 uppercase tracking-tight">{w.topic}</p>
                            <ChevronRight size={14} className="text-rose-300 group-hover:translate-x-1 transition-transform" />
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className="bg-rose-600 text-white font-black text-[8px] uppercase tracking-widest px-2 py-0.5 rounded-full border-none">
                              {w.priority}
                            </Badge>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Fix Detected</span>
                          </div>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                       <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-emerald-100">
                         <Zap size={32} className="text-emerald-500" />
                       </div>
                       <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Zero Weaknesses</p>
                    </div>
                  )}
               </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[3.5rem] bg-emerald-600 text-white overflow-hidden p-10 text-center flex flex-col items-center group">
               <div className="w-20 h-20 bg-white/10 rounded-[2rem] flex items-center justify-center mb-8 backdrop-blur-md group-hover:scale-110 transition-transform">
                 <BookOpen size={32} />
               </div>
               <h3 className="text-2xl font-black uppercase tracking-tight mb-4">Mastery Challenge</h3>
               <p className="text-emerald-50 font-bold text-[10px] uppercase tracking-[0.2em] leading-relaxed mb-10 opacity-80">
                 Topic: {recommendedTopic}<br/>
                 15 CURATED QUESTIONS BASED ON DETECTED GAPS.
               </p>
               <Button variant="secondary" className="w-full h-16 rounded-2xl bg-white text-emerald-600 font-black text-lg uppercase tracking-widest shadow-xl shadow-black/10 hover:bg-emerald-50" asChild>
                 <Link href={`/tests/practice?topic=${encodeURIComponent(recommendedTopic)}`}>FIX NOW <ArrowRight size={20} className="ml-2" /></Link>
               </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
