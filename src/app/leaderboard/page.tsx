export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Trophy, Medal, Star, Flame, Target } from "lucide-react";
import { ErrorState } from "@/components/error-state";

export default async function LeaderboardPage() {
  let topUsers: any[] = [];
  try {
    const rawTopUsers = await db.user.findMany({
      orderBy: { cumulativeScore: "desc" },
      take: 50,
      select: {
        id: true,
        name: true,
        cumulativeScore: true,
        _count: {
          select: { attempts: true },
        },
      },
    });
    // Serialize
    topUsers = JSON.parse(JSON.stringify(rawTopUsers));
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Leaderboard Unavailable" message="Failed to load student rankings. Check your connection." /></div>;
  }

  return (
    <div className="min-h-screen gradient-bg py-16 px-6">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-yellow-400 shadow-2xl shadow-yellow-200 mb-8 rotate-3">
            <Trophy className="h-12 w-12 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tighter uppercase">Hall of Fame</h1>
          <p className="text-slate-500 text-xl font-medium max-w-xl mx-auto">Top performers across all competitive exam categories on ScoreVault.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
           {topUsers.slice(0, 3).map((user, idx) => (
             <Card key={user.id} className={`p-8 border-none shadow-2xl relative overflow-hidden rounded-[2.5rem] flex flex-col items-center text-center ${idx === 0 ? "md:-mt-4 bg-white border-4 border-yellow-400" : "bg-white/80 backdrop-blur-sm mt-4"}`}>
               {idx === 0 && <div className="absolute top-0 right-0 bg-yellow-400 text-white px-6 py-2 rounded-bl-3xl font-black text-[10px] uppercase tracking-widest">Champion</div>}
               <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl font-black ${idx === 0 ? "bg-yellow-100 text-yellow-600" : idx === 1 ? "bg-slate-100 text-slate-600" : "bg-orange-100 text-orange-600"}`}>
                  {idx + 1}
               </div>
               <h3 className="text-xl font-black text-slate-800 mb-1">{user.name}</h3>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{user._count.attempts} Tests Attempted</p>
               <div className="text-3xl font-black text-primary font-mono">{user.cumulativeScore.toFixed(0)}</div>
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Points</div>
             </Card>
           ))}
        </div>

        <div className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50/80">
              <TableRow className="border-none">
                <TableHead className="w-[100px] text-center font-black text-xs uppercase tracking-widest text-slate-400 py-6">Rank</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6">Candidate</TableHead>
                <TableHead className="text-center font-black text-xs uppercase tracking-widest text-slate-400 py-6">Attempts</TableHead>
                <TableHead className="text-right font-black text-xs uppercase tracking-widest text-slate-400 py-6 pr-10">Cumulative Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topUsers.map((user, index) => (
                <TableRow key={user.id} className={`border-slate-50 transition-colors hover:bg-slate-50/50 ${index < 3 ? "bg-slate-50/30" : ""}`}>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-black text-sm ${index < 3 ? "bg-primary text-white" : "text-slate-400"}`}>
                      {index + 1}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-500">
                        {user.name?.charAt(0)}
                      </div>
                      <div className="font-bold text-slate-700">{user.name}</div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase">
                      <Target className="h-3 w-3" />
                      {user._count.attempts}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-10">
                    <div className="flex items-center justify-end gap-2">
                       <span className="font-mono font-black text-xl text-primary">{user.cumulativeScore.toFixed(2)}</span>
                       {index < 10 && <Flame className="h-4 w-4 text-orange-500" />}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {topUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-24">
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                        <Star className="h-8 w-8 text-slate-300" />
                      </div>
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No rankings available yet</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
