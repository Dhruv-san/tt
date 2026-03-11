export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Trophy, BarChart3 } from "lucide-react";

export default async function ResultsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  let attempts: any[] = [];
  try {
    const rawAttempts = await db.attempt.findMany({
      where: { userId: (session.user as any).id },
      include: { test: true },
      orderBy: { createdAt: "desc" },
      take: 2,
    });
    // Serialize to plain object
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
    <div className="container mx-auto py-12 px-6 max-w-6xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
          <BarChart3 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-4xl font-black text-slate-800 tracking-tight">Performance Summary</h1>
          <p className="text-slate-500 font-medium uppercase tracking-widest text-xs mt-1">Showing your Current and Previous Test Reports</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {attempts.map((attempt, index) => (
          <div key={attempt.id} className="relative">
            {index === 0 && (
              <div className="absolute -top-3 -left-3 bg-primary text-white px-4 py-1 rounded-full font-black text-[10px] uppercase tracking-widest z-10 shadow-lg">
                Current Attempt
              </div>
            )}
            {index === 1 && (
              <div className="absolute -top-3 -left-3 bg-slate-500 text-white px-4 py-1 rounded-full font-black text-[10px] uppercase tracking-widest z-10 shadow-lg">
                Previous Attempt
              </div>
            )}
            <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white hover:shadow-2xl transition-all duration-300">
              <div className="p-8 md:p-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                  <div>
                    <Badge variant="outline" className="mb-3 font-black text-primary border-primary/20 bg-primary/5 px-3 py-1 uppercase tracking-widest text-[10px]">
                      {attempt.test.category} • {attempt.test.type.replace("_", " ")}
                    </Badge>
                    <h2 className="text-2xl font-black text-slate-800 tracking-tight">{attempt.test.title}</h2>
                    <p className="text-slate-400 font-medium text-sm mt-1">Attempted on {new Date(attempt.createdAt).toLocaleDateString(undefined, { dateStyle: 'long' })}</p>
                  </div>
                  <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                    <Trophy className="h-6 w-6 text-yellow-500" />
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Total Score</div>
                      <div className="text-2xl font-black text-primary font-mono">{attempt.score.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 flex flex-col items-center text-center">
                     <CheckCircle className="h-6 w-6 text-emerald-600 mb-2" />
                     <div className="text-2xl font-black text-emerald-700 leading-none mb-1">{attempt.correctCount}</div>
                     <div className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
                  </div>
                  <div className="bg-red-50 p-6 rounded-[2rem] border border-red-100 flex flex-col items-center text-center">
                     <XCircle className="h-6 w-6 text-red-600 mb-2" />
                     <div className="text-2xl font-black text-red-700 leading-none mb-1">{attempt.incorrectCount}</div>
                     <div className="text-[10px] font-black text-red-600/60 uppercase tracking-widest">Incorrect</div>
                  </div>
                  <div className="bg-blue-50 p-6 rounded-[2rem] border border-blue-100 flex flex-col items-center text-center">
                     <Clock className="h-6 w-6 text-blue-600 mb-2" />
                     <div className="text-2xl font-black text-blue-700 leading-none mb-1">{formatTime(attempt.timeTaken)}</div>
                     <div className="text-[10px] font-black text-blue-600/60 uppercase tracking-widest">Time Taken</div>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex flex-col items-center text-center">
                     <BarChart3 className="h-6 w-6 text-slate-600 mb-2" />
                     <div className="text-2xl font-black text-slate-700 leading-none mb-1">
                       {attempt.test.totalMarks > 0 ? Math.round((attempt.score / attempt.test.totalMarks) * 100) : 0}%
                     </div>
                     <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accuracy</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        ))}

        {attempts.length === 0 && (
          <div className="text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
               <Trophy className="h-8 w-8 text-slate-300" />
            </div>
            <p className="text-slate-400 font-black uppercase tracking-widest">You haven't taken any tests yet.</p>
            <p className="text-slate-400 text-sm font-medium mt-2">Start your preparation journey today!</p>
          </div>
        )}
      </div>
    </div>
  );
}
