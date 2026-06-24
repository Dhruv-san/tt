import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  User as UserIcon,
  Zap,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  BrainCircuit,
  ShieldCheck
} from "lucide-react";
import { calculateIntelligenceMetrics, getConfidenceLevel } from "@/lib/analytics";
import { generateImprovementPlan } from "@/lib/improvement-engine";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { ReviewSection } from "@/app/dashboard/student/review-section";
import { MomentumGauge } from "@/app/dashboard/student/momentum-gauge";
import { AccuracyStreaks } from "@/app/dashboard/student/accuracy-streaks";
import { PeerRankingBar } from "@/app/dashboard/student/peer-ranking";
import { getUserPeerRank } from "@/lib/actions/ranking-actions";
import { predictExamScore } from "@/lib/score-predictor";
import { ScorePredictorCard } from "@/app/dashboard/student/score-predictor";
import { calculateConsistencyMetrics } from "@/lib/consistency-engine";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  const userEmail = session.user.email!;
  const userId = (session.user as any).id;

  let user: any = null;
  let reviewTopics: any[] = [];
  let momentumScore = 50.0;
  let subjectStreaks: any[] = [];
  let peerRank: any = null;
  let scorePrediction: any = null;
  let consistencyData: any[] = [];

  try {
    const rawUser = await db.user.findUnique({
      where: { email: userEmail },
      include: {
        attempts: {
          where: { completed: true },
          include: {
            test: {
              include: {
                questions: true
              }
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (rawUser) {
      user = JSON.parse(JSON.stringify(rawUser));
    }

    // Phase 4: SRS
    if (await isFeatureEnabled('spaced_repetition', userId)) {
      const dueReviews: any = await (db as any).topicReviewSchedule.findMany({
        where: {
          userId,
          nextReviewDate: { lte: new Date() },
          status: { not: 'mastered' }
        },
        orderBy: [
          { nextReviewDate: 'asc' },
          { lastReviewScore: 'asc' }
        ]
      });

      reviewTopics = dueReviews.map((r: any) => ({
        topic_name: r.tagId,
        last_review_score: r.lastReviewScore,
        interval_days: r.intervalDays,
        status: r.status,
        days_overdue: Math.max(0, Math.floor((Date.now() - new Date(r.nextReviewDate).getTime()) / (1000 * 60 * 60 * 24)))
      }));
    }

    // Phase 5: Momentum
    if (await isFeatureEnabled('momentum_score', userId)) {
      const snapshot: any = await (db as any).userPerformanceSnapshot.findFirst({
        where: { userId },
        orderBy: { snapshotDate: 'desc' }
      });
      if (snapshot) momentumScore = snapshot.momentumScore;
    }

    // Phase 5: Accuracy Streaks
    if (await isFeatureEnabled('accuracy_streaks', userId)) {
       subjectStreaks = await (db as any).accuracyStreak.findMany({
         where: { userId, currentStreak: { gt: 0 } },
         orderBy: { currentStreak: 'desc' }
       });
    }

    // Phase 5: Peer Ranking
    if (await isFeatureEnabled('peer_ranking', userId)) {
       peerRank = await getUserPeerRank(userId);
    }

    // Phase 7: Score Predictor
    if (await isFeatureEnabled('score_predictor', userId)) {
       const mockAttempts = user.attempts.filter((a: any) => a.test.type === 'MOCK_TEST');
       if (mockAttempts.length >= 3) {
          const results = mockAttempts.map((a: any) => ({
             accuracy: a.correctCount / Math.max(1, (a.correctCount + a.incorrectCount)),
             questionsAttempted: a.correctCount + a.incorrectCount,
             avgTimePerQuestion: a.timeTaken / Math.max(1, (a.correctCount + a.incorrectCount)),
             difficultyAvg: 0.5,
             date: new Date(a.createdAt)
          })).reverse();

          scorePrediction = predictExamScore(results, {
            totalQuestions: mockAttempts[0].test.questions.length,
            totalMarks: mockAttempts[0].test.totalMarks,
            negativeMarkingFactor: mockAttempts[0].test.negativeMarkingValue,
            targetScore: mockAttempts[0].test.totalMarks * 0.85,
            timeSeconds: mockAttempts[0].test.duration * 60
          });
       }
    }

    // Phase 8: Consistency
    if (await isFeatureEnabled('consistency_score', userId)) {
       const questionsByTestId: Record<string, any[]> = {};
       user.attempts.forEach((a: any) => {
         questionsByTestId[a.testId] = a.test.questions;
       });
       consistencyData = calculateConsistencyMetrics(user.attempts, questionsByTestId);
    }

  } catch (error) {
    console.error("Dashboard DB error:", error);
  }

  if (!user) {
     return (
       <div className="p-20 text-center">
         <h1 className="text-4xl font-bold">User not found</h1>
         <p className="mt-4 text-slate-500">Please contact support if this persists.</p>
       </div>
     );
  }

  const questionsByTestId: Record<string, any[]> = {};
  user.attempts.forEach((a: any) => {
    questionsByTestId[a.testId] = a.test.questions;
  });

  const metrics = calculateIntelligenceMetrics(user.attempts, questionsByTestId);
  const confidenceLevel = getConfidenceLevel(metrics.confidenceScore);
  const improvementPlan = generateImprovementPlan(metrics.subjectPerformances);

  const strongSubjects = metrics.subjectPerformances
    .filter(s => s.accuracy >= 75)
    .sort((a, b) => b.accuracy - a.accuracy);

  const currentRank = user.rank || "Pending";

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="container mx-auto py-10 px-6 max-w-7xl">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-[2rem] bg-emerald-600 flex items-center justify-center text-white shadow-2xl shadow-emerald-200">
               <UserIcon className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-slate-800 uppercase">{user.name}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">{user.email}</p>
              <div className="flex gap-2 mt-3">
                <Badge className="bg-orange-500 hover:bg-orange-600 font-black text-xs uppercase tracking-widest px-3 py-1 rounded-full border-none">
                  Student Rank # {currentRank}
                </Badge>
                <Badge className="bg-emerald-600 hover:bg-emerald-600 font-black text-xs uppercase tracking-widest px-3 py-1 rounded-full border-none">
                  Score: {user.cumulativeScore.toFixed(1)}
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
             <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
                <div className="text-2xl font-black text-slate-800">{user.attempts.length}</div>
                <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Tests Taken</div>
             </div>
             <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center">
                <div className="text-2xl font-black text-emerald-600 flex items-center justify-center gap-1">
                  <Zap className="h-5 w-5 fill-current" />
                  {Math.round(metrics.overallAccuracy)}%
                </div>
                <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Global Accuracy</div>
             </div>
          </div>
        </div>

        {/* Analytics and Retention row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <MomentumGauge score={momentumScore} />
          {peerRank && <PeerRankingBar percentile={peerRank.percentile} cohort={peerRank.cohort} />}
          <AccuracyStreaks streaks={subjectStreaks} />
          {scorePrediction && <ScorePredictorCard prediction={scorePrediction} />}
        </div>

        {/* Spaced Repetition Section */}
        <div className="mb-12">
          <ReviewSection topics={reviewTopics} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Analytics Column */}
          <div className="lg:col-span-2 space-y-8">
            <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden">
              <CardHeader className="p-8 border-b border-slate-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-6 w-6 text-emerald-600" />
                    <CardTitle className="text-2xl font-black tracking-tight uppercase">Intelligence Engine</CardTitle>
                  </div>
                  <Badge variant="outline" className="font-black text-xs uppercase border-emerald-200 text-emerald-600">
                    Live Analysis
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                {metrics.subjectPerformances.length > 0 ? (
                  metrics.subjectPerformances.map((perf) => {
                    const consistency = consistencyData.find(c => c.topic === perf.subject);
                    return (
                      <div key={perf.subject} className="space-y-3 p-6 rounded-[2rem] hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-sm font-black text-slate-800 uppercase tracking-wider">{perf.subject}</span>
                            <div className="flex items-center gap-2 mt-1">
                               <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{perf.totalQuestions} questions tracked</div>
                               {consistency && (
                                 <Badge className={`text-[8px] font-black uppercase px-2 py-0 ${
                                   consistency.stabilityLabel === 'Stable' ? 'bg-emerald-100 text-emerald-600' :
                                   consistency.stabilityLabel === 'Volatile' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'
                                 }`}>
                                   {consistency.stabilityLabel}
                                 </Badge>
                               )}
                            </div>
                          </div>
                          <div className="text-right">
                             <span className={`text-sm font-black ${perf.accuracy >= 70 ? 'text-emerald-600' : perf.accuracy < 50 ? 'text-rose-600' : 'text-amber-600'}`}>
                               {perf.accuracy.toFixed(1)}% Accuracy
                             </span>
                             {consistency && (
                               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                 Consistency: {consistency.consistencyScore}%
                               </div>
                             )}
                          </div>
                        </div>
                        <Progress value={perf.accuracy} className="h-3 rounded-full bg-slate-100" />

                        {consistency && consistency.stabilityLabel !== 'Stable' && (
                          <p className="text-[10px] text-slate-400 font-bold italic mt-2">
                             "{consistency.stabilityLabel === 'Volatile' ? 'Performance is fluctuating. Focus on exam-day reliability.' : 'Highly erratic performance. Revision of fundamentals recommended.'}"
                          </p>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="py-20 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Target className="h-8 w-8 text-slate-300" />
                    </div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Take some tests to see your analytics</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Improvement Plan Card */}
            <Card className="border-none shadow-xl rounded-[3rem] bg-slate-900 text-white overflow-hidden">
               <CardHeader className="p-8 pb-4">
                  <div className="flex items-center gap-3">
                    <BrainCircuit className="h-6 w-6 text-emerald-400" />
                    <CardTitle className="text-xl font-black uppercase tracking-tight">AI Improvement Plan</CardTitle>
                  </div>
               </CardHeader>
               <CardContent className="p-8 pt-0 space-y-6">
                  {improvementPlan.weaknesses.length > 0 ? (
                    <div className="space-y-4">
                       {improvementPlan.weaknesses.map((w, i) => (
                         <div key={i} className="flex gap-4 items-start bg-white/5 p-4 rounded-2xl border border-white/10">
                            <TrendingDown className="h-5 w-5 text-rose-400 shrink-0 mt-1" />
                            <p className="text-sm font-bold text-emerald-50 leading-relaxed">{w}</p>
                         </div>
                       ))}
                       <div className="mt-6 p-6 bg-emerald-600/20 rounded-2xl border border-emerald-500/30">
                          <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400 mb-2">Recommended Action</h4>
                          <p className="text-sm font-medium text-emerald-50/80 italic">"{improvementPlan.actionPlan}"</p>
                       </div>
                    </div>
                  ) : (
                    <div className="text-center py-10">
                       <ShieldCheck className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                       <p className="text-lg font-bold">Excellent work! No major weaknesses detected.</p>
                       <p className="text-slate-400 text-xs mt-2 uppercase tracking-widest font-black">Maintain your consistency to stay in the top 1%.</p>
                    </div>
                  )}
               </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-8">
            <Card className="border-none shadow-xl rounded-[3rem] bg-emerald-600 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 p-6 opacity-20">
                 <Zap className="h-20 w-20 fill-current" />
              </div>
              <CardHeader className="p-8 pb-4">
                <div className="flex flex-col">
                  <span className="text-xs font-black uppercase tracking-[0.3em] text-emerald-200 mb-1">Performance Score</span>
                  <CardTitle className="text-4xl font-black">{metrics.confidenceScore}%</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                <div className="flex items-center gap-2 mb-6">
                   <Badge className="bg-white/20 hover:bg-white/20 text-white font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl">
                     {confidenceLevel} Confidence
                   </Badge>
                </div>
                <p className="text-xs font-bold text-emerald-100/80 leading-relaxed">
                  Calculated based on your overall accuracy, improvement trends, and consistency over {user.attempts.length} attempts.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden">
               <CardHeader className="p-8 pb-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-6 w-6 text-emerald-600" />
                    <CardTitle className="text-xl font-black uppercase tracking-tight">Strong Areas</CardTitle>
                  </div>
               </CardHeader>
               <CardContent className="p-8 pt-0">
                {strongSubjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {strongSubjects.map(s => (
                      <Badge key={s.subject} className="bg-slate-100 hover:bg-slate-200 text-slate-800 border-none font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl">
                        {s.subject}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-xs font-bold italic">Building your mastery profile...</p>
                )}
               </CardContent>
            </Card>

            <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden">
               <CardContent className="p-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-6">
                    <Award className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-black text-slate-800 mb-2 uppercase tracking-tight">Daily Progress</h3>
                  <p className="text-xs text-slate-400 font-bold leading-relaxed mb-6">Complete at least 3 practice sets daily to maintain your peak performance.</p>
                  <Progress value={Math.min((user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length / 3) * 100, 100)} className="h-2 w-full mb-2 bg-slate-100" />
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    {user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length}/3 Completed
                  </span>
               </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
