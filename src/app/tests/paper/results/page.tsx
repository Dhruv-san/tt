export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle, XCircle, Clock, Trophy, BarChart3,
  BrainCircuit, Sparkles, Target, Zap, RotateCcw,
  ArrowRight
} from "lucide-react";
import { analyzeMistakes } from "@/lib/mistake-analyzer";
import { analyzePerformance, generateFeedback } from "@/lib/improvement-engine";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ResultsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  let attempts: any[] = [];
  try {
    const rawAttempts = await db.attempt.findMany({
      where: { userId: (session.user as any).id },
      include: {
        test: {
          include: {
            _count: {
              select: { questions: true }
            },
            questions: {
              select: { id: true, topic: true, type: true, marks: true, correctOption: true, tagSerialNumber: true }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 2,
    });

    const enrichedAttempts = await Promise.all(rawAttempts.map(async (att) => {
       const qAttempts = await db.questionAttempt.findMany({
         where: {
           userId: (session.user as any).id,
           testId: att.testId,
           createdAt: {
             gte: new Date(att.createdAt.getTime() - 1000 * 60 * 5),
             lte: att.endedAt || new Date(att.createdAt.getTime() + 1000 * 60 * 180)
           }
         },
         include: {
           question: {
             select: { topic: true, type: true, tagSerialNumber: true }
           }
         }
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

  return (
    <div className="container mx-auto py-12 px-6 max-w-6xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight uppercase">Performance Vault</h1>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">Advanced Pattern Analysis & Score Improvement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12">
        {attempts.map((attempt: any, index: number) => {
          const analysis = analyzeMistakes(
            attempt.correctCount,
            attempt.incorrectCount,
            attempt.test?._count?.questions || 0,
            attempt.timeTaken,
            attempt.test?.duration * 60
          );

          const engineAttempts = attempt.qAttempts && attempt.qAttempts.length > 0
            ? attempt.qAttempts.map((qa: any) => ({
                questionId: qa.questionId,
                isCorrect: qa.isCorrect,
                timeTaken: qa.timeTaken,
                topic: qa.question?.topic || attempt.test?.subject || "General",
                tag: qa.question?.tagSerialNumber || "",
                type: qa.question?.type || "CONCEPTUAL"
              }))
            : attempt.test?.questions?.map((q: any) => ({
                questionId: q.id,
                isCorrect: (attempt.answers as any)?.[q.id] === q.correctOption,
                timeTaken: 0,
                topic: q.topic || attempt.test?.subject || "General",
                tag: q.tagSerialNumber || "",
                type: q.type || "CONCEPTUAL"
              })) || [];

          const { topicStats: rawTopicStats, typeStats } = analyzePerformance(engineAttempts);
          const topicStats = rawTopicStats.filter(ts => ts.topic);
          const feedback = generateFeedback(topicStats, typeStats);

          return (
            <div key={attempt.id} className="relative space-y-8">
              {index === 0 && (
                <div className="absolute -top-3 -left-3 bg-emerald-600 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest z-10 shadow-xl flex items-center gap-2">
                  <Sparkles size={14} /> Latest Analysis
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white group">
                  <div className="p-8 md:p-12">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                      <div>
                        <Badge variant="outline" className="mb-4 font-black text-emerald-600 border-emerald-100 bg-emerald-50 px-4 py-1.5 uppercase tracking-widest text-[10px] rounded-full">
                          {attempt.test?.category} • {attempt.test?.type?.replace("_", " ")}
                        </Badge>
                        <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-none">{attempt.test?.title}</h2>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2 flex items-center gap-2">
                           Attempted {new Date(attempt.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-5 bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner">
                        <Trophy className="h-8 w-8 text-orange-500" />
                        <div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Final Score</div>
                          <div className="text-3xl font-black text-emerald-600 font-mono">{attempt.score.toFixed(2)}</div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                      <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex flex-col items-center text-center">
                         <CheckCircle className="h-6 w-6 text-emerald-600 mb-2" />
                         <div className="text-2xl font-black text-emerald-700 leading-none mb-1">{attempt.correctCount}</div>
                         <div className="text-[8px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
                      </div>
                      <div className="bg-red-50 p-6 rounded-[2rem] border border-red-100 flex flex-col items-center text-center">
                         <XCircle className="h-6 w-6 text-red-600 mb-2" />
                         <div className="text-2xl font-black text-red-700 leading-none mb-1">{attempt.incorrectCount}</div>
                         <div className="text-[8px] font-black text-red-600/60 uppercase tracking-widest">Incorrect</div>
                      </div>
                      <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 flex flex-col items-center text-center">
                         <Clock className="h-6 w-6 text-blue-600 mb-2" />
                         <div className="text-2xl font-black text-blue-700 leading-none mb-1">{formatTime(attempt.timeTaken)}</div>
                         <div className="text-[8px] font-black text-blue-600/60 uppercase tracking-widest">Time Taken</div>
                      </div>
                      <div className="bg-orange-50 p-6 rounded-[2rem] border border-orange-100 flex flex-col items-center text-center">
                         <BarChart3 className="h-6 w-6 text-orange-600 mb-2" />
                         <div className="text-2xl font-black text-orange-700 leading-none mb-1">{analysis.accuracy}%</div>
                         <div className="text-[8px] font-black text-orange-600/60 uppercase tracking-widest">Precision</div>
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-slate-900 text-white flex flex-col relative group">
                  <div className="p-10 flex-1 relative z-10 flex flex-col">
                    <div className="flex items-center gap-3 mb-8">
                       <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center">
                          <BrainCircuit className="h-6 w-6 text-white" />
                       </div>
                       <h3 className="text-xl font-black uppercase tracking-tighter italic">Analysis Engine</h3>
                    </div>

                    <div className="flex-1 space-y-6">
                       <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em]">Heuristic Feedback:</p>
                       <p className="text-xl font-bold leading-relaxed text-emerald-50">
                         "{analysis.feedback}"
                       </p>
                    </div>

                    <div className="mt-10 p-6 bg-white/5 rounded-2xl border border-white/10">
                       <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">Technical Insight</div>
                       <p className="text-xs font-medium text-slate-400 leading-relaxed italic">
                         Operating using deterministic performance pattern recognition algorithms.
                       </p>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card className="border-none shadow-xl rounded-[2.5rem] p-8 bg-white">
                  <div className="flex items-center gap-3 mb-8">
                    <Target className="text-emerald-600 h-6 w-6" />
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter">Topic Weakness Mapping</h3>
                  </div>
                  <div className="space-y-6">
                    {topicStats.length > 0 ? topicStats.map((stat) => (
                      <div key={`${stat.topic}-${stat.tag}`} className="space-y-2">
                        <div className="flex justify-between items-end">
                          <div className="flex flex-col">
                             <span className="font-bold text-slate-700 text-sm">{stat.topic}</span>
                             {stat.tag && <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{stat.tag}</span>}
                          </div>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest ${
                            stat.status === "Weak" ? "bg-red-50 text-red-600" :
                            stat.status === "Moderate" ? "bg-orange-50 text-orange-600" :
                            "bg-emerald-50 text-emerald-600"
                          }`}>
                            {stat.status}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                          <div
                            className={`h-full transition-all duration-500 ${
                              stat.status === "Weak" ? "bg-red-500" :
                              stat.status === "Moderate" ? "bg-orange-500" :
                              "bg-emerald-500"
                            }`}
                            style={{ width: `${stat.accuracy}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[8px] font-black text-slate-400 uppercase tracking-widest">
                          <span>Accuracy: {Math.round(stat.accuracy)}%</span>
                          <span>Avg. Time: {Math.round(stat.avgTime)}s</span>
                        </div>
                      </div>
                    )) : (
                      <div className="text-center py-10 text-slate-400 text-sm italic">
                         Topic analytics are being compiled.
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="border-none shadow-xl rounded-[2.5rem] p-8 bg-emerald-600 text-white">
                  <div className="flex items-center gap-3 mb-8">
                    <Zap className="text-emerald-200 h-6 w-6" />
                    <h3 className="text-xl font-black uppercase tracking-tighter">Score Improvement Loop</h3>
                  </div>
                  <div className="space-y-6">
                    {feedback.length > 0 ? feedback.slice(0, 2).map((item) => (
                      <div key={`${item.topic}-${item.tag}`} className="bg-white/10 p-5 rounded-2xl border border-white/10 space-y-4">
                        <p className="font-bold text-emerald-50 text-sm italic">"{item.feedback}"</p>
                        <div className="space-y-2">
                           {item.actions.map((action, i) => (
                             <div key={i} className="flex items-start gap-2">
                               <div className="w-4 h-4 rounded-full bg-emerald-400 text-emerald-900 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">{i+1}</div>
                               <span className="text-xs font-medium text-emerald-100">{action}</span>
                             </div>
                           ))}
                        </div>
                        <Button variant="secondary" size="sm" className="w-full mt-2 font-black text-[10px] uppercase tracking-widest h-10 rounded-xl shadow-lg" asChild>
                          <Link href={`/tests/practice?topic=${encodeURIComponent(item.topic)}&tag=${encodeURIComponent(item.tag || "")}`}>
                            Start Practice <ArrowRight size={14} className="ml-2" />
                          </Link>
                        </Button>
                      </div>
                    )) : (
                       <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                          <p className="text-xs text-emerald-100 italic leading-relaxed">The engine recommends attempting a dedicated Mock Test to generate actionable improvement data for your profile.</p>
                       </div>
                    )}
                    <Button variant="outline" className="w-full h-12 rounded-xl bg-emerald-700/30 border-emerald-400/30 font-black uppercase tracking-widest text-[10px] hover:bg-emerald-700/50 text-white" asChild>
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

        {attempts.length === 0 && (
          <div className="text-center py-32 bg-slate-50 rounded-[4rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
               <Trophy className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tighter mb-2">Vault Entry Empty</h3>
            <p className="text-slate-400 font-bold text-lg">Initialize your profile with a mock test.</p>
          </div>
        )}
      </div>
    </div>
  );
}
