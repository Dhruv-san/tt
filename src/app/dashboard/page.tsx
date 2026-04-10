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
  Award,
  Flame,
  Star,
  LayoutDashboard
} from "lucide-react";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  // Fallback to test user if no session for easier preview (remove in real prod)
  const userEmail = session?.user?.email;

  if (!userEmail) {
     return (
       <div className="min-h-screen gradient-bg flex items-center justify-center p-6">
         <Card className="max-w-md w-full border-none shadow-2xl rounded-[3rem] p-12 text-center bg-white/80 backdrop-blur-xl">
           <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-8 text-primary">
              <User size={40} />
           </div>
           <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tighter mb-4">Aspirant Vault Locked</h1>
           <p className="text-slate-500 font-bold mb-8">Please login to your SCOREVAULT account to access your personal analytics and preparation roadmap.</p>
           <div className="flex flex-col gap-3">
             <a href="/login" className="w-full bg-primary text-white font-black py-4 rounded-2xl shadow-xl shadow-primary/20 hover:scale-105 transition-transform uppercase tracking-widest text-xs">Sign In</a>
             <a href="/register" className="w-full bg-slate-100 text-slate-600 font-black py-4 rounded-2xl hover:bg-slate-200 transition-colors uppercase tracking-widest text-xs">Create Account</a>
           </div>
         </Card>
       </div>
     );
  }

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
        <h1 className="text-4xl font-black text-slate-800">CANDIDATE NOT FOUND</h1>
        <p className="mt-4 text-slate-500 font-bold uppercase tracking-widest text-xs">Error communicating with SCOREVAULT Intelligence Hub.</p>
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
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-6 bg-white/40 backdrop-blur-xl p-8 rounded-[3rem] border border-white/60 shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center text-white shadow-2xl shadow-primary/20">
              <User className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-4xl font-black tracking-tighter text-slate-800">{user.name}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1">{user.email}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge className="bg-orange-500 hover:bg-orange-600 font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-lg shadow-orange-200">
                   Level {user.level || 1}
                </Badge>
                <Badge className="bg-slate-800 hover:bg-slate-900 font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-lg">
                   Rank # {currentRank}
                </Badge>
                <Badge className="bg-primary hover:bg-primary font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full border-none shadow-lg shadow-primary/20">
                  Points: {user.cumulativeScore.toFixed(0)}
                </Badge>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 w-full md:w-auto">
             <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center min-w-[100px]">
                <div className="text-2xl font-black text-slate-800">{user.attempts.length}</div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Tests</div>
             </div>
             <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center min-w-[100px]">
                <div className="text-2xl font-black text-primary flex items-center justify-center gap-1">
                  <Flame className="h-5 w-5 fill-current text-orange-500" />
                  {user.currentStreak || 0}
                </div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Streak</div>
             </div>
             <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm text-center min-w-[100px]">
                <div className="text-2xl font-black text-emerald-600 flex items-center justify-center gap-1">
                  <Star className="h-5 w-5 fill-current" />
                  {Math.round(subjectPerformances.reduce((acc, curr) => acc + curr.accuracy, 0) / (subjectPerformances.length || 1))}%
                </div>
                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Accuracy</div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Analytics */}
          <Card className="lg:col-span-2 border-none shadow-2xl rounded-[3rem] bg-white/80 backdrop-blur-md overflow-hidden">
            <CardHeader className="p-10 border-b border-slate-50 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6 text-primary" />
                <CardTitle className="text-2xl font-black tracking-tight uppercase">Subject Mastery</CardTitle>
              </div>
              <Badge variant="outline" className="font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full border-slate-200">Intelligence Engine v2.0</Badge>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
              {subjectPerformances.length > 0 ? (
                subjectPerformances.map((perf) => (
                  <div key={perf.subject} className="group">
                    <div className="flex justify-between items-end mb-3">
                      <div>
                        <span className="text-sm font-black text-slate-800 uppercase tracking-wider group-hover:text-primary transition-colors">{perf.subject}</span>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{perf.attempts} preparation cycles</div>
                      </div>
                      <span className={`text-sm font-black ${perf.accuracy >= 70 ? 'text-emerald-500' : perf.accuracy < 50 ? 'text-rose-500' : 'text-amber-500'}`}>
                        {perf.accuracy.toFixed(1)}% Accuracy
                      </span>
                    </div>
                    <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-50">
                       <div
                         className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ${perf.accuracy >= 70 ? 'bg-emerald-500' : perf.accuracy < 50 ? 'bg-rose-500' : 'bg-amber-500'}`}
                         style={{ width: `${perf.accuracy}%` }}
                       />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-200">
                    <Target size={40} />
                  </div>
                  <h3 className="text-xl font-black text-slate-300 uppercase tracking-widest">No Intelligence Data</h3>
                  <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Take your first mock test to calibrate the engine.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Side Panels */}
          <div className="space-y-8">
            <Card className="border-none shadow-2xl rounded-[3rem] bg-emerald-600 text-white overflow-hidden group">
              <div className="p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-700">
                   <TrendingUp size={120} />
                </div>
                <div className="relative z-10">
                   <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                         <TrendingUp className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl font-black uppercase tracking-tight italic">Strong Subjects</CardTitle>
                   </div>
                   {strongSubjects.length > 0 ? (
                     <div className="flex flex-wrap gap-2">
                       {strongSubjects.map(s => (
                         <Badge key={s.subject} className="bg-white/20 hover:bg-white/30 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all">
                           {s.subject}
                         </Badge>
                       ))}
                     </div>
                   ) : (
                     <p className="text-emerald-100 text-xs font-bold italic leading-relaxed">Continue practicing to identify your competitive advantages.</p>
                   )}
                </div>
              </div>
            </Card>

            <Card className="border-none shadow-2xl rounded-[3rem] bg-rose-600 text-white overflow-hidden group">
              <div className="p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 group-hover:rotate-45 transition-transform duration-700">
                   <TrendingDown size={120} />
                </div>
                <div className="relative z-10">
                   <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md">
                         <TrendingDown className="h-6 w-6" />
                      </div>
                      <CardTitle className="text-xl font-black uppercase tracking-tight italic">Critical Weakness</CardTitle>
                   </div>
                   {weakSubjects.length > 0 ? (
                     <div className="flex flex-wrap gap-2">
                       {weakSubjects.map(s => (
                         <Badge key={s.subject} className="bg-white/20 hover:bg-white/30 text-white border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all">
                           {s.subject}
                         </Badge>
                       ))}
                     </div>
                   ) : (
                     <p className="text-rose-100 text-xs font-bold italic leading-relaxed">System scan complete: No critical subject gaps detected yet.</p>
                   )}
                </div>
              </div>
            </Card>

            <Card className="border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden relative group">
               <CardContent className="p-10 flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-3xl bg-slate-50 flex items-center justify-center text-slate-300 mb-8 group-hover:scale-110 transition-transform duration-500">
                    <Award size={40} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-3 uppercase tracking-tighter italic">Daily Grind Goal</h3>
                  <p className="text-xs text-slate-400 font-bold leading-relaxed mb-8">Maintain consistency. 3 tests daily is the Lucknow preparation standard.</p>

                  <div className="w-full mb-3">
                    <Progress value={Math.min((user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length / 3) * 100, 100)} className="h-3 rounded-full bg-slate-100" />
                  </div>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                    {user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length} / 3 COMPLETED
                  </span>

                  {user.attempts.filter((a: any) => new Date(a.createdAt).toDateString() === new Date().toDateString()).length >= 3 && (
                    <Badge className="mt-6 bg-emerald-100 text-emerald-600 border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-full">Goal Achieved +50 XP</Badge>
                  )}
               </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
