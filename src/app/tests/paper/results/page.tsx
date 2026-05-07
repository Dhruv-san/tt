export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle,
  XCircle,
  Clock,
  Trophy,
  BarChart3,
  BrainCircuit,
  Sparkles,
  Zap,
  Target,
  ArrowRight
} from "lucide-react";
import { calculateIntelligenceMetrics } from "@/lib/analytics";
import { generateImprovementPlan } from "@/lib/improvement-engine";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { processErrorTaxonomy } from "@/lib/error-taxonomy";
import { ErrorTaxonomyView } from "./error-taxonomy-ui";
import { TimeAnalyticsView } from "./time-analytics-ui";
import { calculateTimeProjection, getTopicTimeAnalysis } from "@/lib/time-intelligence";
import Link from "next/link";

export default async function ResultsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  const userId = (session.user as any).id;
  const flags = {
    errorTaxonomy: await isFeatureEnabled('error_taxonomy', userId),
    timeIntelligence: await isFeatureEnabled('time_intelligence', userId)
  };

  let attempts: any[] = [];
  let timeAnalysis: any[] = [];

  try {
    const rawAttempts = await db.attempt.findMany({
      where: { userId },
      include: {
        test: {
          include: {
            questions: true
          }
        },
        enrichedQuestionAttempts: {
          include: {
            question: true
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 2,
    });

    if (flags.errorTaxonomy && rawAttempts.length > 0) {
      await processErrorTaxonomy(rawAttempts[0].id, userId);
    }

    if (flags.timeIntelligence) {
      timeAnalysis = await getTopicTimeAnalysis(userId);
    }

    attempts = JSON.parse(JSON.stringify(rawAttempts));
  } catch (error) {
    console.error("Failed to fetch results:", error);
    attempts = [];
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="container mx-auto py-12 px-6 max-w-6xl space-y-12">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight uppercase">Intelligence Dashboard</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">Deep analysis of your last attempts</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {attempts.map((attempt, index) => {
          const questionsByTestId = { [attempt.testId]: attempt.test.questions };
          const metrics = calculateIntelligenceMetrics([attempt], questionsByTestId);
          const improvement = generateImprovementPlan(metrics.subjectPerformances);

          const incorrectEnriched = attempt.enrichedQuestionAttempts?.filter((a: any) => !a.isCorrect) || [];

          const primaryWeakness = improvement.weaknesses.length > 0
            ? metrics.subjectPerformances.sort((a, b) => a.accuracy - b.accuracy)[0].subject
            : null;

          const timeProjection = index === 0 && attempt.test.type === 'MOCK_TEST' ? calculateTimeProjection(
            attempt.timeTaken / Math.max(1, Object.keys(attempt.answers).length),
            attempt.test.questions.length,
            attempt.test.duration * 60
          ) : null;

          return (
            <div key={attempt.id} className="space-y-12 pb-12 border-b border-slate-100 last:border-0">
              <div className="relative">
                {index === 0 && (
                  <div className="absolute -top-3 -left-3 bg-emerald-600 text-white px-6 py-2 rounded-full font-black text-xs uppercase tracking-widest z-10 shadow-xl flex items-center gap-2">
                    <Sparkles size={14} /> Latest Analysis
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white group">
                    <div className="p-8 md:p-12">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                          <Badge variant="outline" className="mb-4 font-black text-emerald-600 border-emerald-100 bg-emerald-50 px-4 py-1.5 uppercase tracking-widest text-xs rounded-full">
                            {attempt.test.category} • {attempt.test.type.replace("_", " ")}
                          </Badge>
                          <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none">{attempt.test.title}</h2>
                          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
                             Attempted {new Date(attempt.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                          </p>
                        </div>
                        <div className="flex items-center gap-5 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner">
                          <Trophy className="h-8 w-8 text-orange-500" />
                          <div>
                            <div className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Final Score</div>
                            <div className="text-3xl font-black text-emerald-600 font-mono">{attempt.score.toFixed(2)}</div>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 flex flex-col items-center text-center transition-transform hover:scale-105">
                           <CheckCircle className="h-8 w-8 text-emerald-600 mb-3" />
                           <div className="text-3xl font-black text-emerald-700 leading-none mb-1">{attempt.correctCount}</div>
                           <div className="text-xs font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
                        </div>
                        <div className="bg-red-50 p-8 rounded-[2.5rem] border border-red-100 flex flex-col items-center text-center transition-transform hover:scale-105">
                           <XCircle className="h-8 w-8 text-red-600 mb-3" />
                           <div className="text-3xl font-black text-red-700 leading-none mb-1">{attempt.incorrectCount}</div>
                           <div className="text-xs font-black text-red-600/60 uppercase tracking-widest">Incorrect</div>
                        </div>
                        <div className="bg-blue-50 p-8 rounded-[2.5rem] border border-blue-100 flex flex-col items-center text-center transition-transform hover:scale-105">
                           <Clock className="h-8 w-8 text-blue-600 mb-3" />
                           <div className="text-3xl font-black text-blue-700 leading-none mb-1">{formatTime(attempt.timeTaken)}</div>
                           <div className="text-xs font-black text-blue-600/60 uppercase tracking-widest">Time Taken</div>
                        </div>
                        <div className="bg-orange-50 p-8 rounded-[2.5rem] border border-orange-100 flex flex-col items-center text-center transition-transform hover:scale-105">
                           <Target className="h-8 w-8 text-orange-600 mb-3" />
                           <div className="text-3xl font-black text-orange-700 leading-none mb-1">
                             {Math.round(metrics.overallAccuracy)}%
                           </div>
                           <div className="text-xs font-black text-orange-600/60 uppercase tracking-widest">Accuracy</div>
                        </div>
                      </div>
                    </div>
                  </Card>

                  <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-slate-900 text-white flex flex-col relative group">
                    <div className="absolute inset-0 bg-emerald-600/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="p-10 flex-1 relative z-10 flex flex-col">
                      <div className="flex items-center gap-3 mb-8">
                         <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                            <BrainCircuit className="h-6 w-6 text-white" />
                         </div>
                         <h3 className="text-xl font-black uppercase tracking-tighter italic">Intelligence Engine</h3>
                      </div>

                      <div className="flex-1 space-y-6">
                         <p className="text-slate-400 text-xs font-black uppercase tracking-[0.3em]">Performance Insight:</p>
                         <div className="space-y-4">
                           {improvement.weaknesses.length > 0 ? (
                             improvement.weaknesses.slice(0, 2).map((w, i) => (
                               <p key={i} className="text-sm font-bold leading-relaxed text-emerald-50 border-l-2 border-emerald-500 pl-4">
                                 {w}
                               </p>
                             ))
                           ) : (
                             <p className="text-sm font-bold leading-relaxed text-emerald-50 border-l-2 border-emerald-500 pl-4">
                               Excellent performance across all identified topics in this test.
                             </p>
                           )}
                         </div>

                         {primaryWeakness && (
                           <div className="pt-6">
                              <Button asChild className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-emerald-500/20 group">
                                <Link href={`/tests/practice?tagId=${encodeURIComponent(primaryWeakness)}`}>
                                  Start Remedial Practice <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Link>
                              </Button>
                              <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest mt-3">Targeted 15-question adaptive session</p>
                           </div>
                         )}
                      </div>

                      <div className="mt-10 p-6 bg-white/5 rounded-2xl border border-white/10">
                         <div className="flex items-center gap-2 mb-2">
                            <Zap size={12} className="text-emerald-400" />
                            <div className="text-xs font-black text-slate-500 uppercase tracking-widest">Confidence Score</div>
                         </div>
                         <div className="text-2xl font-black text-emerald-400">{metrics.confidenceScore}%</div>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {flags.timeIntelligence && index === 0 && (
                <TimeAnalyticsView
                  analysis={timeAnalysis}
                  projection={timeProjection}
                />
              )}

              {flags.errorTaxonomy && incorrectEnriched.length > 0 && (
                <ErrorTaxonomyView attempts={incorrectEnriched} />
              )}
            </div>
          );
        })}

        {attempts.length === 0 && (
          <div className="text-center py-32 bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
               <Trophy className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2">No preparation data found</h3>
            <p className="text-slate-400 font-bold text-lg">Start your first mock test to unlock ML-based analytics.</p>
          </div>
        )}
      </div>
    </div>
  );
}
