export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Trophy, Medal, Star } from "lucide-react";

export default async function LeaderboardPage() {
  const topUsers = await db.user.findMany({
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

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      <div className="text-center mb-12">
        <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
        <h1 className="text-4xl font-bold mb-2">Global Leaderboard</h1>
        <p className="text-muted-foreground text-lg">See how you rank against the best students nationwide</p>
      </div>

      <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead className="w-[100px] text-center">Rank</TableHead>
              <TableHead>Student</TableHead>
              <TableHead className="text-center">Tests Taken</TableHead>
              <TableHead className="text-right">Cumulative Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {topUsers.map((user, index) => (
              <TableRow key={user.id} className={index < 3 ? "bg-primary/5" : ""}>
                <TableCell className="text-center font-bold">
                  {index === 0 ? <Medal className="h-6 w-6 text-yellow-500 mx-auto" /> :
                   index === 1 ? <Medal className="h-6 w-6 text-slate-400 mx-auto" /> :
                   index === 2 ? <Medal className="h-6 w-6 text-amber-600 mx-auto" /> :
                   (index + 1)}
                </TableCell>
                <TableCell>
                  <div className="font-semibold">{user.name}</div>
                </TableCell>
                <TableCell className="text-center">{user._count.attempts}</TableCell>
                <TableCell className="text-right font-mono font-bold text-primary">
                  {user.cumulativeScore.toFixed(2)}
                </TableCell>
              </TableRow>
            ))}
            {topUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-20 text-muted-foreground">
                  No rankings available yet. Be the first to take a test!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
