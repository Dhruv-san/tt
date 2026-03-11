export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User,
  TrendingUp,
  Target,
  TrendingDown,
  Zap,
  BarChart3,
  Award
} from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Mock user for testing if no session
  const userEmail = session?.user?.email || "test@example.com";

  let user: any = null;
  try {
    const rawUser = await db.user.findUnique({
      where: { email: userEmail },
      include: {
        attempts: {
          where: { completed: true },
          include: {
            test: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (rawUser) {
      user = JSON.parse(JSON.stringify(rawUser));
    }
  } catch (error) {
    console.error("Dashboard DB error:", error);
  }

  if (!user) {
     return (
       <div className="p-20 text-center">
         <h1 className="text-4xl font-bold">Please login to view dashboard</h1>
         <p className="mt-4">You need to be logged in to track your progress.</p>
       </div>
     );
  }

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

  const strongSubjects = subjectPerformances.filter(p => p.accuracy >= 70);
  const weakSubjects = subjectPerformances.filter(p => p.accuracy < 50);

  return (
    <div className="min-h-screen gradient-bg py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] border border-white/60 shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/20">
              <User className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-slate-800">{user.name}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">{user.email}</p>
              <div className="flex gap-2 mt-3">
                <Badge className="bg-orange-500 hover:bg-orange-600 font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border-none">
                  Student Rank # {currentRank}
                </Badge>
                <Badge className="bg-primary hover:bg-primary font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border-none">
                  Score: {user.cumulativeScore.toFixed(1)}
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
             <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center">
                <div className="text-2xl font-black text-slate-800">{user.attempts.length}</div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tests Taken</div>
             </div>
             <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center">
                <div className="text-2xl font-black text-primary flex items-center justify-center gap-1">
                  <Zap className="h-5 w-5 fill-current" />
                  {Math.round(subjectPerformances.reduce((acc, curr) => acc + curr.accuracy, 0) / (subjectPerformances.length || 1))}%
                </div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Avg Accuracy</div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] bg-white/80 backdrop-blur-md overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-50">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6 text-primary" />
                <CardTitle className="text-2xl font-black tracking-tight">Subject-wise Analytics</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              {subjectPerformances.length > 0 ? (
                subjectPerformances.map((perf) => (
                  <div key={perf.subject} className="space-y-3">
                    <div className="flex justify-between items-end">
                      <div>
                        <span className="text-sm font-black text-slate-800 uppercase tracking-wider">{perf.subject}</span>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{perf.attempts} attempts</div>
                      </div>
                      <span className={`text-sm font-black ${perf.accuracy >= 70 ? 'text-emerald-500' : perf.accuracy < 50 ? 'text-rose-500' : 'text-amber-500'}`}>
                        {perf.accuracy.toFixed(1)}% Accuracy
                      </span>
                    </div>
                    <Progress value={perf.accuracy} className="h-3 rounded-full bg-slate-100" />
                  </div>
                ))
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

          <div className="space-y-8">
            <Card className="border-none shadow-2xl rounded-[3rem] bg-emerald-500 text-white overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="h-6 w-6" />
                  <CardTitle className="text-xl font-black">Strong Areas</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                {strongSubjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {strongSubjects.map(s => (
                      <Badge key={s.subject} className="bg-white/20 hover:bg-white/30 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl">
                        {s.subject}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-emerald-100 text-xs font-bold italic">Keep practicing to build your strong subjects!</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[3rem] bg-rose-500 text-white overflow-hidden">
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-3">
                  <TrendingDown className="h-6 w-6" />
                  <CardTitle className="text-xl font-black">Needs Improvement</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0">
                {weakSubjects.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {weakSubjects.map(s => (
                      <Badge key={s.subject} className="bg-white/20 hover:bg-white/30 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl">
                        {s.subject}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-rose-100 text-xs font-bold italic">No weak areas identified yet. Great job!</p>
                )}
              </CardContent>
            </Card>

            <Card className="border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden">
               <CardContent className="p-8 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-300 mb-6">
                    <Award className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-black text-slate-800 mb-2 uppercase tracking-tight">Daily Goal</h3>
                  <p className="text-xs text-slate-400 font-bold leading-relaxed mb-6">Complete at least 3 practice sets daily to stay on top of the leaderboard.</p>
                  <Progress value={Math.min((user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length / 3) * 100, 100)} className="h-2 w-full mb-2" />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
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
