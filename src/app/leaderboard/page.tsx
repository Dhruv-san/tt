export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Trophy, Star, Flame } from "lucide-react";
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
        level: true,
        currentStreak: true,
        xp: true,
        _count: {
          select: { attempts: true },
        },
      },
    });
    topUsers = JSON.parse(JSON.stringify(rawTopUsers));
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Leaderboard Unavailable" message="Failed to load student rankings. Check your connection." /></div>;
  }

  return (
    <div className="min-h-screen gradient-bg py-16 px-6">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-3xl bg-[#ffc800] border-b-8 border-[#e5a400] mb-8 animate-float">
            <Trophy className="h-14 w-14 text-white" />
          </div>
          <h1 className="text-duo-title text-5xl md:text-6xl mb-4">LEADERBOARD</h1>
          <p className="text-[#afafaf] text-xl font-bold max-w-xl mx-auto uppercase tracking-wider">Compete with the best and climb to the top!</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 items-end">
           {/* Visual podium logic simplified */}
           <div className="flex flex-col items-center order-2 md:order-1">
              <div className="w-20 h-20 rounded-full border-4 mb-4 flex items-center justify-center text-white font-black text-2xl bg-[#58cc02] border-[#46a302]">
                {topUsers[1]?.name?.charAt(0) || "2"}
              </div>
              <div className="w-full duo-card bg-white h-48 flex flex-col items-center justify-center text-center">
                <div className="font-black text-[#4b4b4b] uppercase text-sm mb-1">{topUsers[1]?.name || "N/A"}</div>
                <div className="text-xs font-bold text-[#afafaf] mb-4">LVL {topUsers[1]?.level || 1}</div>
                <div className="text-3xl font-black text-[#58cc02]">{topUsers[1]?.cumulativeScore.toFixed(0) || 0}</div>
                <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">POINTS</div>
              </div>
           </div>

           <div className="flex flex-col items-center order-1 md:order-2">
              <div className="w-24 h-24 rounded-full border-4 mb-4 flex items-center justify-center text-white font-black text-4xl bg-[#ffc800] border-[#e5a400]">
                {topUsers[0]?.name?.charAt(0) || "1"}
              </div>
              <div className="w-full duo-card bg-white border-[#ffc800] h-64 flex flex-col items-center justify-center text-center">
                <div className="font-black text-[#4b4b4b] uppercase text-sm mb-1">{topUsers[0]?.name || "N/A"}</div>
                <div className="text-xs font-bold text-[#afafaf] mb-4">LVL {topUsers[0]?.level || 1}</div>
                <div className="text-4xl font-black text-[#58cc02]">{topUsers[0]?.cumulativeScore.toFixed(0) || 0}</div>
                <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">POINTS</div>
              </div>
           </div>

           <div className="flex flex-col items-center order-3 md:order-3">
              <div className="w-20 h-20 rounded-full border-4 mb-4 flex items-center justify-center text-white font-black text-2xl bg-[#1cb0f6] border-[#1899d6]">
                {topUsers[2]?.name?.charAt(0) || "3"}
              </div>
              <div className="w-full duo-card bg-white h-48 flex flex-col items-center justify-center text-center">
                <div className="font-black text-[#4b4b4b] uppercase text-sm mb-1">{topUsers[2]?.name || "N/A"}</div>
                <div className="text-xs font-bold text-[#afafaf] mb-4">LVL {topUsers[2]?.level || 1}</div>
                <div className="text-3xl font-black text-[#58cc02]">{topUsers[2]?.cumulativeScore.toFixed(0) || 0}</div>
                <div className="text-[10px] font-black text-[#afafaf] uppercase tracking-widest mt-1">POINTS</div>
              </div>
           </div>
        </div>

        <div className="duo-card bg-white border-[#e5e5e5] p-0 overflow-hidden">
          <Table>
            <TableHeader className="bg-[#f7f7f7]">
              <TableRow className="border-b-4 border-[#e5e5e5] hover:bg-transparent">
                <TableHead className="w-[100px] text-center font-black text-[#afafaf] uppercase tracking-widest py-6">RANK</TableHead>
                <TableHead className="font-black text-[#afafaf] uppercase tracking-widest py-6">CANDIDATE</TableHead>
                <TableHead className="text-center font-black text-[#afafaf] uppercase tracking-widest py-6">STREAK</TableHead>
                <TableHead className="text-right font-black text-[#afafaf] uppercase tracking-widest py-6 pr-10">SCORE</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topUsers.map((user, index) => (
                <TableRow key={user.id} className="border-b-2 border-[#e5e5e5] hover:bg-[#f7f7f7] transition-colors">
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center justify-center w-10 h-10 rounded-xl font-black text-lg ${index === 0 ? 'bg-[#ffc800] text-white border-b-4 border-[#e5a400]' : index === 1 ? 'bg-[#e5e5e5] text-[#4b4b4b]' : index === 2 ? 'bg-[#cd7f32] text-white' : 'text-[#afafaf]'}`}>
                      {index + 1}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-[#58cc02] border-b-4 border-[#46a302] flex items-center justify-center text-xs font-black text-white">
                        {user.name?.charAt(0)}
                      </div>
                      <div>
                        <div className="font-black text-[#4b4b4b] uppercase text-sm">{user.name}</div>
                        <div className="text-[10px] font-bold text-[#afafaf] uppercase tracking-wider">LEVEL {user.level}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="inline-flex items-center gap-1.5 text-[#ff4b4b] font-black">
                      <Flame className="h-4 w-4 fill-current" />
                      {user.currentStreak}
                    </div>
                  </TableCell>
                  <TableCell className="text-right pr-10">
                    <div className="flex items-center justify-end gap-2">
                       <span className="font-black text-2xl text-[#58cc02]">{user.cumulativeScore.toFixed(0)}</span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
