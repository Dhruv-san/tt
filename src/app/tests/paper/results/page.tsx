export const dynamic = "force-dynamic";

import { Metadata } from 'next';
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle, XCircle, Clock, Trophy, BarChart3,
  BrainCircuit, Target, Zap, RotateCcw,
  ArrowRight,
  Info
} from "lucide-react";
import { analyzeMistakes } from "@/lib/mistake-analyzer";
import { analyzePerformance, generateFeedback } from "@/lib/improvement-engine";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import ResultsClient from "./results-client";

export const metadata: Metadata = {
  title: "Test Results | SCOREVAULT",
  description: "Detailed analysis of your examination attempt and improvement roadmap.",
};

export default async function ResultsPage() {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return <ResultsClient />;
  }

  let attempts: any[] = [];
  try {
    const rawAttempts = await db.attempt.findMany({
      where: { userId: (session.user as any).id },
      include: {
        test: {
          include: {
            _count: {
              select: { questions: true }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 1,
    });

    const enrichedAttempts = await Promise.all(rawAttempts.map(async (att) => {
       // Robust fetching: Get the exact number of question attempts for this test,
       // ordered by most recent, to ensure we get the ones from THIS session.
       const qAttempts = await db.questionAttempt.findMany({
         where: {
           userId: (session.user as any).id,
           testId: att.testId,
         },
         include: {
           question: {
             select: { subject: true, topic: true, type: true, tagSerialNumber: true }
           }
         },
         orderBy: { createdAt: "desc" },
         take: att.test?._count?.questions || 0
       });
       return { ...att, qAttempts };
    }));

    attempts = JSON.parse(JSON.stringify(enrichedAttempts));
  } catch (error) {
    console.error("Failed to fetch results:", error);
    attempts = [];
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (attempts.length === 0) {
     return <ResultsClient />;
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 md:py-20 px-4 md:px-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center gap-4 mb-10">
          <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shrink-0">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight uppercase leading-none">Performance Vault</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] md:text-[10px] mt-2">Advanced Pattern Analysis & Score Improvement</p>
          </div>
        </header>

        {attempts.map((attempt: any) => {
          const analysis = analyzeMistakes(
            attempt.correctCount,
            attempt.incorrectCount,
            attempt.test?._count?.questions || 0,
            attempt.timeTaken,
            attempt.test?.duration * 60
          );

          // Convert DB model to Engine format
          const engineAttempts = (attempt.qAttempts || []).map((qa: any) => ({
            questionId: qa.questionId,
            isCorrect: qa.isCorrect,
            timeTaken: qa.timeTaken,
            subject: qa.question?.subject || attempt.test?.subject,
            tag: qa.question?.tagSerialNumber || "",
            type: qa.question?.type || "CONCEPTUAL"
          }));

          const { topicStats, typeStats } = analyzePerformance(engineAttempts);
          const feedback = generateFeedback(topicStats, typeStats);

          return (
            <div key={attempt.id} className="space-y-8 md:space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                <Card className="lg:col-span-2 border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-white">
                  <div className={`h-2 w-full bg-emerald-500`} />
                  <div className="p-8 md:p-14">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 md:mb-12">
                      <div>
                        <Badge variant="outline" className="font-black text-[10px] uppercase tracking-[0.2em] mb-3 text-emerald-600 bg-emerald-50 border-none px-4 py-1.5 rounded-full">
                          Session Analysis
                        </Badge>
                        <h2 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight uppercase leading-tight">{attempt.test?.title}</h2>
                      </div>
                      <div className="bg-slate-50 p-5 md:p-6 rounded-3xl border border-slate-100 flex items-center gap-4 shrink-0">
                        <Trophy className="text-primary h-8 w-8 md:h-10 md:w-10" />
                        <div>
                           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Final Score</div>
                           <div className="text-2xl md:text-3xl font-black text-primary font-mono">{attempt.score.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                      <div className="bg-emerald-50 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-emerald-100 flex flex-col items-center text-center">
                         <CheckCircle className="h-5 w-5 md:h-6 md:w-6 text-emerald-600 mb-2" />
                         <div className="text-xl md:text-2xl font-black text-emerald-700 leading-none mb-1">{attempt.correctCount}</div>
                         <div className="text-[8px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
                      </div>
                      <div className="bg-rose-50 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-rose-100 flex flex-col items-center text-center">
                         <XCircle className="h-5 w-5 md:h-6 md:w-6 text-rose-600 mb-2" />
                         <div className="text-xl md:text-2xl font-black text-rose-700 leading-none mb-1">{attempt.incorrectCount}</div>
                         <div className="text-[8px] font-black text-rose-600/60 uppercase tracking-widest">Incorrect</div>
                      </div>
                      <div className="bg-blue-50 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-blue-100 flex flex-col items-center text-center">
                         <Clock className="h-5 w-5 md:h-6 md:w-6 text-blue-600 mb-2" />
                         <div className="text-xl md:text-2xl font-black text-blue-700 leading-none mb-1">{formatTime(attempt.timeTaken)}</div>
                         <div className="text-[8px] font-black text-blue-600/60 uppercase tracking-widest">Time Taken</div>
                      </div>
                      <div className="bg-orange-50 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-orange-100 flex flex-col items-center text-center">
                         <BarChart3 className="h-5 w-5 md:h-6 md:w-6 text-orange-600 mb-2" />
                         <div className="text-xl md:text-2xl font-black text-orange-700 leading-none mb-1">{analysis.accuracy}%</div>
                         <div className="text-[8px] font-black text-orange-600/60 uppercase tracking-widest">Precision</div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-slate-900 text-white flex flex-col relative group">
                  <div className="p-8 md:p-10 flex-1 relative z-10 flex flex-col">
                    <div className="flex items-center gap-3 mb-6 md:mb-8">
                       <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                          <BrainCircuit className="h-6 w-6 text-white" />
                       </div>
                       <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter italic">Analysis Engine</h3>
                    </div>

                    <div className="flex-1 space-y-4 md:space-y-6">
                       <p className="text-slate-400 text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em]">Heuristic Feedback:</p>
                       <div className="text-lg md:text-xl font-bold leading-relaxed text-emerald-50">
                         <span>"{analysis.feedback}"</span>
                       </div>
                    </div>

                    <div className="mt-8 md:mt-10 p-5 md:p-6 bg-white/5 rounded-2xl border border-white/10">
                       <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Technical Insight</div>
                       <p className="text-[11px] font-medium text-slate-400 leading-relaxed italic">
                         Operating using deterministic performance pattern recognition algorithms.
                       </p>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 bg-white">
                  <div className="flex items-center gap-3 mb-6 md:mb-8">
                    <Target className="text-emerald-600 h-6 w-6" />
                    <h3 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tighter">Topic Weakness Mapping</h3>
                  </div>
                  <div className="space-y-5 md:space-y-6">
                    {topicStats.length > 0 ? topicStats.map((stat) => (
                      <div key={`${stat.subject}-${stat.tag}`} className="space-y-2">
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col min-w-0 flex-1">
                             <span className="font-bold text-slate-700 text-xs md:text-sm uppercase tracking-tight truncate">{stat.subject}</span>
                             {stat.tag && <span className="text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest mt-0.5 truncate">{stat.tag}</span>}
                          </div>
                          <Badge className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest ${
                            stat.status === "Weak" ? "bg-rose-50 text-rose-600" :
                            stat.status === "Moderate" ? "bg-amber-50 text-amber-600" :
                            "bg-emerald-50 text-emerald-600"
                          } border-none rounded-full px-2 shrink-0 ml-2`}>
                            {stat.status}
                          </Badge>
                        </div>
                        <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                          <div
                            className={`h-full transition-all duration-500 ${
                              stat.status === "Weak" ? "bg-rose-500" :
                              stat.status === "Moderate" ? "bg-amber-500" :
                              "bg-emerald-500"
                            }`}
                            style={{ width: `${stat.accuracy}%` }}
                          />
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-10 md:py-12 bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] border-2 border-dashed border-slate-200">
                         <Info className="mx-auto h-6 w-6 md:h-8 md:w-8 text-slate-300 mb-3" />
                         <p className="text-slate-400 font-bold uppercase text-[9px] md:text-[10px] tracking-widest px-4">Topic analytics are being compiled.</p>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="border-none shadow-xl rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 bg-emerald-600 text-white">
                  <div className="flex items-center gap-3 mb-6 md:mb-8">
                    <Zap className="text-emerald-200 h-6 w-6" />
                    <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter">Score Improvement Loop</h3>
                  </div>
                  <div className="space-y-5 md:space-y-6">
                    {feedback.length > 0 ? feedback.slice(0, 2).map((item) => (
                      <div key={`${item.subject}-${item.tag}`} className="bg-white/10 p-5 rounded-3xl border border-white/10 space-y-4">
                        <div className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-emerald-200 truncate">{item.subject} {item.tag && `(${item.tag})`}</div>
                        <p className="font-bold text-emerald-50 text-xs md:text-sm italic leading-relaxed line-clamp-3">"{item.feedback}"</p>
                        <Button variant="secondary" size="sm" className="w-full mt-2 font-black text-[9px] md:text-[10px] uppercase tracking-widest h-11 md:h-12 rounded-xl shadow-lg" asChild>
                          <Link href={`/tests/practice?topic=${encodeURIComponent(item.subject)}${item.tag ? '&tag=' + encodeURIComponent(item.tag) : ''}`}>
                            Start Practice <ArrowRight size={14} className="ml-2" />
                          </Link>
                        </Button>
                      </div>
                    )) : (
                       <div className="p-8 md:p-10 bg-white/5 rounded-3xl border border-white/10 text-center">
                          <p className="text-[10px] md:text-xs text-emerald-100 font-bold uppercase tracking-widest leading-relaxed">Ready for next mock</p>
                       </div>
                    )}
                    <Button variant="outline" className="w-full h-12 md:h-14 rounded-xl bg-emerald-700/30 border-emerald-400/30 font-black uppercase tracking-widest text-[9px] md:text-[10px] hover:bg-emerald-700/50 text-white" asChild>
                       <Link href={`/tests/paper/${attempt.testId}/start`}>
                         <RotateCcw size={14} className="mr-2" /> Full Retry
                       </Link>
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
