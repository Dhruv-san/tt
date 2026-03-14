import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";
import {
  User as UserIcon,
  Zap,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Flame,
  Star,
  ShieldCheck,
  Trophy,
  Brain
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { calculateIntelligenceReport } from "@/lib/analytics";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email || "test@example.com";

  const user = await db.user.findUnique({
    where: { email: userEmail },
    include: {
      attempts: {
        where: { completed: true },
        include: {
          test: {
            include: { questions: true }
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!user) {
     return (
       <div className="p-20 text-center gradient-bg min-h-screen">
         <h1 className="text-4xl font-black text-duo-title">Please login to view dashboard</h1>
         <p className="mt-4 font-bold text-[#afafaf]">You need to be logged in to track your progress.</p>
       </div>
     );
  }

  const report = calculateIntelligenceReport(user.attempts as any);
  const higherScoreCount = await db.user.count({
    where: { cumulativeScore: { gt: user.cumulativeScore } },
  });
  const currentRank = higherScoreCount + 1;

  return (
    <div className="min-h-screen gradient-bg py-8 px-4">
      <div className="container mx-auto max-w-6xl">

        {/* DUO HEADER CARD */}
        <div className="duo-card bg-white mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-[#58cc02] border-b-8 border-[#46a302] flex items-center justify-center text-white animate-float">
              <UserIcon className="h-12 w-12" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-[#4b4b4b] tracking-tight">{user.name}</h1>
              <div className="flex flex-wrap gap-3 mt-2">
                <div className="flex items-center gap-1 bg-[#ffc800] text-white px-3 py-1 rounded-2xl border-b-4 border-[#e5a400] font-black text-xs">
                  <Flame className="h-4 w-4 fill-current" />
                  {user.currentStreak} DAY STREAK
                </div>
                <div className="flex items-center gap-1 bg-[#1cb0f6] text-white px-3 py-1 rounded-2xl border-b-4 border-[#1899d6] font-black text-xs">
                  <Star className="h-4 w-4 fill-current" />
                  LEVEL {user.level}
                </div>
                <div className="flex items-center gap-1 bg-[#ff4b4b] text-white px-3 py-1 rounded-2xl border-b-4 border-[#d33131] font-black text-xs">
                  <Trophy className="h-4 w-4 fill-current" />
                  RANK #{currentRank}
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4">
             <div className="text-center">
                <div className="text-4xl font-black text-[#58cc02]">{Math.floor(user.xp)}</div>
                <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest">TOTAL XP</div>
             </div>
             <div className="w-[1px] h-12 bg-[#e5e5e5] self-center" />
             <div className="text-center">
                <div className="text-4xl font-black text-[#1cb0f6]">{user.attempts.length}</div>
                <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest">TESTS DONE</div>
             </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* INTELLIGENCE ENGINE CARD */}
          <Card className="lg:col-span-2 duo-card border-[#1cb0f6] bg-[#1cb0f6]/5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
              <div className="flex items-center gap-3">
                <Brain className="h-8 w-8 text-[#1cb0f6]" />
                <CardTitle className="text-2xl font-black text-[#1cb0f6]">Intelligence Report</CardTitle>
              </div>
              <Badge className="bg-[#1cb0f6] text-white border-none font-black px-4 py-1 rounded-full">
                {report.readinessLevel}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white duo-card border-[#e5e5e5] text-center">
                   <div className="text-3xl font-black text-[#4b4b4b]">{report.confidenceScore.toFixed(1)}%</div>
                   <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">Confidence Score</div>
                </div>
                <div className="bg-white duo-card border-[#e5e5e5] text-center">
                   <div className="text-3xl font-black text-[#58cc02] flex items-center justify-center gap-1">
                     <TrendingUp className="h-6 w-6" />
                     +{report.trend.toFixed(1)}%
                   </div>
                   <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">Growth Trend</div>
                </div>
                <div className="bg-white duo-card border-[#e5e5e5] text-center">
                   <div className="text-3xl font-black text-[#ffc800]">{report.consistency.toFixed(0)}%</div>
                   <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">Consistency</div>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="font-black text-[#4b4b4b] uppercase text-sm tracking-wider">Subject Mastery</h3>
                {Object.entries(report.subjectMetrics).map(([subject, stats]) => (
                  <div key={subject} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <span className="font-black text-[#4b4b4b] text-sm">{subject}</span>
                      <span className="font-black text-[#58cc02] text-sm">{stats.accuracy.toFixed(1)}% Accuracy</span>
                    </div>
                    <div className="progress-container">
                      <div
                        className="progress-bar bg-[#58cc02]"
                        style={{ width: `${stats.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* SIDEBAR CARDS */}
          <div className="space-y-8">
            <Card className="duo-card border-[#ffc800] bg-[#ffc800]/5">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <Award className="h-6 w-6 text-[#ffc800]" />
                  <CardTitle className="text-xl font-black text-[#4b4b4b]">Unlocked Badges</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {Array.isArray(user.badges) && (user.badges as string[]).length > 0 ? (
                    (user.badges as string[]).map(badge => (
                      <div key={badge} className="w-12 h-12 rounded-full bg-[#ffc800] flex items-center justify-center text-white border-b-4 border-[#e5a400] transition-transform hover:scale-110 cursor-help" title={badge}>
                        <Star className="h-6 w-6 fill-current" />
                      </div>
                    ))
                  ) : (
                    <p className="text-[#afafaf] text-xs font-bold italic">Keep practicing to earn your first badge!</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="duo-card border-[#ff4b4b] bg-[#ff4b4b]/5">
               <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="w-20 h-20 rounded-3xl bg-[#ff4b4b] border-b-8 border-[#d33131] flex items-center justify-center text-white mb-6">
                    <ShieldCheck className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-black text-[#4b4b4b] mb-2">Daily Challenge</h3>
                  <p className="text-xs text-[#afafaf] font-bold leading-relaxed mb-6">Maintain your streak by taking at least one mock test or PYQ today!</p>
                  <div className="progress-container w-full mb-3">
                    <div
                      className="progress-bar bg-[#ff4b4b]"
                      style={{ width: user.attempts.some(a => new Date(a.createdAt).toDateString() === new Date().toDateString()) ? '100%' : '0%' }}
                    />
                  </div>
                  <span className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest">
                    {user.attempts.some(a => new Date(a.createdAt).toDateString() === new Date().toDateString()) ? 'COMPLETED' : 'INCOMPLETE'}
                  </span>
               </CardContent>
            </Card>

            <div className="duo-card border-[#e5e5e5] bg-white text-center p-8">
               <Trophy className="h-12 w-12 text-[#ffc800] mx-auto mb-4" />
               <h4 className="font-black text-[#4b4b4b] text-lg">Top 5% Ready</h4>
               <p className="text-[#afafaf] text-xs font-bold mt-2">Your performance is better than 95% of students in the UPSC category.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
