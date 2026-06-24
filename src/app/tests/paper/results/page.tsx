export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Clock,
  CircleCheck,
  CircleX,
  Target,
  BrainCircuit,
  TrendingDown,
  TrendingUp,
  Sparkles,
  Zap,
  LayoutDashboard,
  PlayCircle
} from "lucide-react";
import { calculateIntelligenceMetrics } from "@/lib/analytics";
import { generateImprovementPlan } from "@/lib/improvement-engine";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function formatTime(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export default async function ResultsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  let attempts: any[] = [];
  try {
    attempts = await db.attempt.findMany({
      where: { userId: (session.user as any).id },
      include: {
        test: {
          include: {
            questions: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    });
  } catch (error) {
    console.error("Results Stability Error:", error);
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="container mx-auto py-8 md:py-16 px-4 md:px-8 max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 md:mb-20">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 md:w-20 md:h-20 rounded-2xl md:rounded-[2.5rem] bg-emerald-600 flex items-center justify-center text-white shadow-xl shadow-emerald-200">
               <BrainCircuit className="h-7 w-7 md:h-10 md:w-10" />
            </div>
            <div>
              <h1 className="text-2xl md:text-5xl font-black text-slate-800 tracking-tighter uppercase leading-none">Intelligence Hub</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] md:text-xs mt-1 md:mt-3 opacity-60">Real-time performance analysis</p>
            </div>
          </div>
          <Button variant="ghost" asChild className="rounded-2xl font-black uppercase tracking-widest text-xs h-12 px-6 border border-slate-200 bg-white shadow-sm">
            <Link href="/dashboard"><LayoutDashboard className="h-4 w-4 mr-2" /> Back to Dashboard</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-12 md:gap-20">
          {attempts.map((attempt, index) => {
            const questionsByTestId = { [attempt.testId]: attempt.test.questions || [] };
            const metrics = calculateIntelligenceMetrics([attempt], questionsByTestId);
            const improvement = generateImprovementPlan(metrics.subjectPerformances);

            return (
              <div key={attempt.id} className="relative">
                {index === 0 && (
                  <div className="absolute -top-4 left-4 md:left-10 bg-emerald-600 text-white px-5 py-2 rounded-full font-black text-[9px] uppercase tracking-widest z-10 shadow-xl flex items-center gap-2 border-2 border-white">
                    <Sparkles size={12} /> New Analysis
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-10">
                  {/* Performance Metrics Card */}
                  <Card className="lg:col-span-2 border-none shadow-xl rounded-[2rem] md:rounded-[5rem] overflow-hidden bg-white relative group">
                    <div className="p-6 md:p-14">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12 md:mb-16">
                        <div className="min-w-0 flex-1">
                          <Badge variant="outline" className="mb-4 font-black text-emerald-600 border-emerald-100 bg-emerald-50 px-4 py-1.5 uppercase tracking-widest text-[9px] rounded-full">
                            {attempt.test.category} • {attempt.test.type.replace("_", " ")}
                          </Badge>
                          <h2 className="text-2xl md:text-4xl font-black text-slate-800 tracking-tight leading-tight truncate md:whitespace-normal">{attempt.test.title}</h2>
                          <p className="text-slate-400 font-bold text-[9px] md:text-xs uppercase tracking-[0.2em] mt-3 opacity-60">
                             Attempted on {new Date(attempt.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}
                          </p>
                        </div>
                        <div className="flex items-center gap-6 bg-slate-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3.5rem] border border-slate-100 w-full md:w-auto shadow-inner">
                          <Trophy className="h-8 w-8 md:h-10 md:w-10 text-orange-500 shrink-0" />
                          <div>
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">Final Score</div>
                            <div className="text-3xl md:text-5xl font-black text-emerald-600 font-mono tracking-tighter">{attempt.score.toFixed(2)}</div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                        <div className="bg-emerald-50/40 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-emerald-100/50 flex flex-col items-center text-center transition-all hover:bg-emerald-50">
                           <CircleCheck className="h-6 w-6 md:h-10 md:w-10 text-emerald-600 mb-4" />
                           <div className="text-2xl md:text-4xl font-black text-emerald-800 leading-none mb-1">{attempt.correctCount}</div>
                           <div className="text-[9px] md:text-xs font-black text-emerald-600/50 uppercase tracking-widest mt-1">Correct</div>
                        </div>
                        <div className="bg-red-50/40 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-red-100/50 flex flex-col items-center text-center transition-all hover:bg-red-50">
                           <CircleX className="h-6 w-6 md:h-10 md:w-10 text-red-600 mb-4" />
                           <div className="text-2xl md:text-4xl font-black text-red-800 leading-none mb-1">{attempt.incorrectCount}</div>
                           <div className="text-[9px] md:text-xs font-black text-red-600/50 uppercase tracking-widest mt-1">Mistakes</div>
                        </div>
                        <div className="bg-blue-50/40 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-blue-100/50 flex flex-col items-center text-center transition-all hover:bg-blue-50">
                           <Clock className="h-6 w-6 md:h-10 md:w-10 text-blue-600 mb-4" />
                           <div className="text-xl md:text-4xl font-black text-blue-800 leading-none mb-1 truncate w-full px-2">{formatTime(attempt.timeTaken)}</div>
                           <div className="text-[9px] md:text-xs font-black text-blue-600/50 uppercase tracking-widest mt-1">Duration</div>
                        </div>
                        <div className="bg-orange-50/40 p-6 md:p-10 rounded-[1.5rem] md:rounded-[3rem] border border-orange-100/50 flex flex-col items-center text-center transition-all hover:bg-orange-50">
                           <Target className="h-6 w-6 md:h-10 md:w-10 text-orange-600 mb-4" />
                           <div className="text-2xl md:text-4xl font-black text-orange-800 leading-none mb-1">
                             {Math.round(metrics.overallAccuracy)}%
                           </div>
                           <div className="text-[9px] md:text-xs font-black text-orange-600/50 uppercase tracking-widest mt-1">Precision</div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  {/* AI Performance Insight Card */}
                  <Card className="border-none shadow-2xl rounded-[2rem] md:rounded-[5rem] overflow-hidden bg-slate-900 text-white flex flex-col relative group">
                    <div className="p-8 md:p-12 flex-1 flex flex-col relative z-10">
                      <div className="flex items-center gap-4 mb-10 md:mb-12">
                         <div className="w-12 h-12 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <BrainCircuit className="h-7 w-7 text-white" />
                         </div>
                         <h3 className="text-lg md:text-2xl font-black uppercase tracking-tighter italic">Insight: {improvement.weakestArea || "Analysis"}</h3>
                      </div>

                      <div className="flex-1 space-y-6 md:space-y-8">
                         <p className="text-slate-500 text-[9px] md:text-xs font-black uppercase tracking-[0.4em]">Performance Insight:</p>
                         <div className="space-y-5">
                           {improvement.weaknesses.length > 0 ? (
                             improvement.weaknesses.slice(0, 2).map((w: string, i: number) => (
                               <div key={i} className="flex gap-4 items-start bg-white/5 p-4 md:p-6 rounded-[1.5rem] border border-white/10 shadow-lg">
                                  <TrendingDown className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                                  <p className="text-xs md:text-base font-bold leading-relaxed text-emerald-50">
                                    {w}
                                  </p>
                               </div>
                             ))
                           ) : (
                             <div className="flex gap-4 items-start bg-emerald-500/10 p-5 rounded-[1.5rem] border border-emerald-500/20 shadow-lg">
                                <TrendingUp className="h-6 w-6 text-emerald-400 shrink-0" />
                                <p className="text-xs md:text-lg font-bold leading-relaxed text-emerald-50">
                                  No significant gaps identified. You've demonstrated consistent mastery in this test.
                                </p>
                             </div>
                           )}
                         </div>

                         {improvement.weakestArea && (
                           <div className="pt-6">
                              <Button asChild className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 font-black text-white shadow-xl shadow-emerald-900/20">
                                 <Link href={`/tests/practice?topic=${encodeURIComponent(improvement.weakestArea)}`}>
                                    <PlayCircle className="mr-2 h-5 w-5" /> START REMEDIAL PRACTICE
                                 </Link>
                              </Button>
                           </div>
                         )}
                      </div>

                      <div className="mt-12 p-6 md:p-8 bg-white/5 rounded-[2rem] border border-white/10 shadow-inner">
                         <div className="flex items-center gap-3 mb-3">
                            <Zap size={14} className="text-emerald-400" />
                            <div className="text-[9px] md:text-xs font-black text-slate-400 uppercase tracking-widest">Confidence Index</div>
                         </div>
                         <div className="text-3xl md:text-5xl font-black text-emerald-400 tracking-tighter">{metrics.confidenceScore}%</div>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>
            );
          })}

          {attempts.length === 0 && (
            <div className="text-center py-24 md:py-40 bg-white rounded-[3rem] md:rounded-[6rem] border-2 border-dashed border-slate-200 shadow-sm flex flex-col items-center">
              <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-50 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center mb-10 shadow-inner">
                 <Trophy className="h-8 w-8 md:h-12 md:w-12 text-slate-200" />
              </div>
              <h3 className="text-xl md:text-3xl font-black text-slate-800 uppercase tracking-tight mb-4 leading-none">Intelligence Engine Offline</h3>
              <p className="text-slate-400 font-bold text-sm md:text-xl max-w-sm px-6">Submit your first mock test to activate deep performance analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
