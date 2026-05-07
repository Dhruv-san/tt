"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Flame, Trophy } from "lucide-react";

interface AccuracyStreaksProps {
  streaks: any[];
}

export function AccuracyStreaks({ streaks }: AccuracyStreaksProps) {
  if (streaks.length === 0) return null;

  return (
    <Card className="border-none shadow-xl rounded-[3rem] bg-slate-900 text-white overflow-hidden relative group">
      <CardHeader className="p-8 pb-4">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-400" />
          <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Subject Streaks</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-8 pt-0 space-y-4">
        {streaks.slice(0, 3).map((streak) => (
          <div key={streak.tagId} className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/10">
            <div className="flex flex-col">
              <span className="text-xs font-black uppercase tracking-tight text-slate-300">{streak.tagId}</span>
              <div className="flex items-center gap-1.5 mt-1">
                 <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                 <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Active Streak</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-black text-white">{streak.currentStreak}</div>
                <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">Sessions</div>
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center text-orange-400">
                <Flame size={20} className="fill-current" />
              </div>
            </div>
          </div>
        ))}

        {streaks.length > 0 && (
          <div className="pt-2 flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
             <Trophy size={10} /> Best Overall Streak: {Math.max(...streaks.map(s => s.bestStreak))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
