export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  Zap,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  BrainCircuit,
  ShieldCheck
} from "lucide-react";
import { calculateIntelligenceMetrics, getConfidenceLevel } from "@/lib/analytics";
import { generateImprovementPlan } from "@/lib/improvement-engine";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  let user: any = null;
  let metrics: any = { subjectPerformances: [], overallAccuracy: 0, timeEfficiency: 0, confidenceScore: 0 };
  let improvementPlan: any = { weaknesses: [], recommendations: [], actionPlan: "" };
  let confidenceLevel = "Developing";
  let currentRank = "N/A";

  try {
    user = await db.user.findUnique({
      where: { id: (session.user as any).id },
      include: {
        attempts: {
          include: {
            test: {
              include: {
                questions: true
              }
            }
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (user) {
      const questionsByTestId: Record<string, any[]> = {};
      user.attempts.forEach((a: any) => {
        questionsByTestId[a.testId] = a.test.questions || [];
      });

      metrics = calculateIntelligenceMetrics(user.attempts, questionsByTestId);
      improvementPlan = generateImprovementPlan(metrics.subjectPerformances);
      confidenceLevel = getConfidenceLevel(metrics.confidenceScore);

      const allUsers = await db.user.findMany({
        orderBy: { cumulativeScore: "desc" },
        select: { id: true }
      });
      const rankIdx = allUsers.findIndex(u => u.id === user.id);
      currentRank = rankIdx !== -1 ? (rankIdx + 1).toString() : "N/A";
    }
  } catch (error) {
    console.error("Dashboard Stability Error:", error);
  }

  if (!user) return <div className="p-10 text-center font-black">Data Sync Issue. Refreshing...</div>;

  const strongSubjects = metrics.subjectPerformances.filter((p: any) => p.accuracy >= 70);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 overflow-x-hidden">
      <div className="container mx-auto py-6 md:py-12 px-4 md:px-8 max-w-7xl">
        {/* Mobile-First Profile Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 md:mb-16">
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-[2rem] bg-emerald-600 flex items-center justify-center text-white text-2xl md:text-3xl font-black shadow-xl shadow-emerald-200 shrink-0">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl md:text-4xl font-black text-slate-800 uppercase tracking-tight leading-none truncate">{user.name}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] md:text-xs mt-1 md:mt-2 truncate opacity-60">{user.email}</p>
              <div className="flex flex-wrap gap-2 mt-3 md:mt-4">
                <Badge className="bg-orange-500 hover:bg-orange-600 font-black text-[9px] md:text-xs uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm">
                  Rank #{currentRank}
                </Badge>
                <Badge className="bg-emerald-600 hover:bg-emerald-600 font-black text-[9px] md:text-xs uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-sm">
                  Score: {user.cumulativeScore.toFixed(1)}
                </Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
             <div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 border border-slate-100 text-center shadow-sm flex-1">
                <div className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Success</div>
                <div className="text-xl md:text-2xl font-black text-emerald-600">{Math.round(metrics.overallAccuracy)}%</div>
             </div>
             <div className="bg-white rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 border border-slate-100 text-center shadow-sm flex-1">
                <div className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Level</div>
                <div className="text-xl md:text-2xl font-black text-primary">{user.level}</div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
          {/* Main Analytics Column */}
          <div className="lg:col-span-2 space-y-8 md:space-y-12">
            <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[4rem] bg-white overflow-hidden">
              <CardHeader className="p-6 md:p-10 border-b border-slate-50">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-5 w-5 md:h-7 md:w-7 text-emerald-600" />
                    <CardTitle className="text-lg md:text-2xl font-black tracking-tight uppercase leading-none">Intelligence Engine</CardTitle>
                  </div>
                  <Badge variant="outline" className="font-black text-[9px] md:text-xs uppercase border-emerald-200 text-emerald-600 shrink-0 px-3 py-1">
                    Live Analysis
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-10 space-y-8 md:space-y-10">
                {metrics.subjectPerformances.length > 0 ? (
                  metrics.subjectPerformances.map((perf: any) => (
                    <div key={perf.subject} className="space-y-3">
                      <div className="flex justify-between items-end gap-4">
                        <div className="min-w-0">
                          <span className="text-xs md:text-base font-black text-slate-800 uppercase tracking-wider block truncate">{perf.subject}</span>
                          <div className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{perf.totalQuestions} questions tracked</div>
                        </div>
                        <span className={`text-[10px] md:text-sm font-black whitespace-nowrap ${perf.accuracy >= 70 ? 'text-emerald-600' : perf.accuracy < 50 ? 'text-rose-600' : 'text-amber-600'}`}>
                          {perf.accuracy.toFixed(1)}% Accuracy
                        </span>
                      </div>
                      <Progress value={perf.accuracy} className="h-2.5 md:h-4 rounded-full bg-slate-50 shadow-inner" />
                    </div>
                  ))
                ) : (
                  <div className="py-16 md:py-24 text-center">
                    <div className="w-14 h-14 md:w-20 md:h-20 bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                      <Target className="h-7 w-7 md:h-10 md:w-10 text-slate-200" />
                    </div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] md:text-xs">Take mock tests to unlock deep analytics</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Improvement Plan Card */}
            <Card className="border-none shadow-2xl rounded-[2rem] md:rounded-[4rem] bg-slate-900 text-white overflow-hidden relative group">
               <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                  <BrainCircuit className="h-40 w-40" />
               </div>
               <CardHeader className="p-6 md:p-10 pb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <BrainCircuit className="h-5 w-5 md:h-7 md:w-7 text-emerald-400" />
                    <CardTitle className="text-base md:text-xl font-black uppercase tracking-tight">AI Improvement Plan</CardTitle>
                  </div>
               </CardHeader>
               <CardContent className="p-6 md:p-10 pt-0 space-y-5 md:space-y-8 relative z-10">
                  {improvementPlan.weaknesses.length > 0 ? (
                    <div className="space-y-5">
                       {improvementPlan.weaknesses.slice(0, 3).map((w: string, i: number) => (
                         <div key={i} className="flex gap-4 items-start bg-white/5 p-4 md:p-5 rounded-2xl border border-white/10 shadow-lg">
                            <TrendingDown className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                            <p className="text-xs md:text-base font-bold text-emerald-50 leading-relaxed">{w}</p>
                         </div>
                       ))}
                       <div className="mt-6 md:mt-10 p-6 md:p-8 bg-emerald-600/20 rounded-[2rem] border border-emerald-500/30">
                          <h4 className="text-[10px] md:text-xs font-black uppercase tracking-[0.2em] text-emerald-400 mb-3">Recommended Action</h4>
                          <p className="text-xs md:text-lg font-medium text-emerald-50 leading-relaxed italic">"{improvementPlan.actionPlan}"</p>
                       </div>
                    </div>
                  ) : (
                    <div className="text-center py-10 md:py-16">
                       <ShieldCheck className="h-12 w-12 md:h-16 md:w-16 text-emerald-400 mx-auto mb-6" />
                       <p className="text-lg md:text-2xl font-black">Performance Mastery!</p>
                       <p className="text-slate-400 text-[10px] md:text-xs mt-3 uppercase tracking-widest font-black opacity-80">Maintain your current focus to stay in the top 1%.</p>
                    </div>
                  )}
               </CardContent>
            </Card>
          </div>

          {/* Right Sidebar - Sticky on Desktop */}
          <div className="space-y-6 md:space-y-10 lg:sticky lg:top-28 lg:self-start">
            <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[3rem] bg-emerald-600 text-white overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:scale-110 transition-transform">
                 <Zap className="h-20 w-20 fill-current" />
              </div>
              <CardHeader className="p-6 md:p-8 pb-4">
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] text-emerald-200 mb-2">Confidence Score</span>
                  <CardTitle className="text-4xl md:text-6xl font-black tracking-tighter">{metrics.confidenceScore}%</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 pt-0">
                <div className="flex items-center gap-2 mb-6 md:mb-8">
                   <Badge className="bg-white/20 hover:bg-white/30 text-white font-black text-[10px] md:text-xs uppercase tracking-widest px-4 py-2 rounded-xl border-none shadow-lg">
                     {confidenceLevel} Precision
                   </Badge>
                </div>
                <p className="text-[10px] md:text-xs font-bold text-emerald-100/90 leading-relaxed">
                  Based on {user.attempts.length} attempts, factoring in precision trends and subject mastery.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[3rem] bg-white overflow-hidden">
               <CardHeader className="p-6 md:p-8 pb-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-emerald-600" />
                    <CardTitle className="text-base md:text-xl font-black uppercase tracking-tight">Top performing</CardTitle>
                  </div>
               </CardHeader>
               <CardContent className="p-6 md:p-8 pt-0">
                {strongSubjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2 md:gap-3">
                    {strongSubjects.slice(0, 8).map((s: any) => (
                      <Badge key={s.subject} className="bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border-slate-100 font-black text-[10px] uppercase tracking-widest px-3 md:px-5 py-2 rounded-xl transition-all shadow-sm">
                        {s.subject}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-[10px] md:text-xs font-bold italic opacity-60">Building performance profile...</p>
                )}
               </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[3rem] bg-white overflow-hidden">
               <CardContent className="p-8 md:p-10 flex flex-col items-center text-center">
                  <div className="w-14 h-14 md:w-16 md:h-16 rounded-[1.5rem] bg-slate-50 flex items-center justify-center text-slate-300 mb-6 shadow-inner">
                    <Award className="h-7 w-7 md:h-8 md:w-8" />
                  </div>
                  <h3 className="text-base md:text-lg font-black text-slate-800 mb-2 uppercase tracking-tight">Daily Streak</h3>
                  <p className="text-[10px] md:text-xs text-slate-400 font-bold leading-relaxed mb-6">Complete 3 sets daily to maintain peak accuracy.</p>
                  <Progress value={Math.min((user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length / 3) * 100, 100)} className="h-2.5 w-full mb-3 bg-slate-50" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-80">
                    {user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length}/3 Sessions Done
                  </span>
               </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
