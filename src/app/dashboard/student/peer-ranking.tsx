"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface PeerRankingProps {
  percentile: number;
  cohort: string;
}

export function PeerRankingBar({ percentile, cohort }: PeerRankingProps) {
  const displayCohort = cohort.split('_').map(s => s.toUpperCase()).join(' ');
  const displayPercentile = Math.round(100 - percentile);

  return (
    <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden relative group hover:shadow-2xl transition-all">
      <CardHeader className="p-8 pb-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" />
          <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-500">Peer Standing</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-8 pt-0">
        <div className="mb-6">
          <div className="flex justify-between items-end mb-2">
            <span className="text-3xl font-black text-slate-800">Top {displayPercentile}%</span>
            <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-blue-100 text-blue-600 bg-blue-50 px-2 py-0.5">
              {displayCohort}
            </Badge>
          </div>
          <Progress value={percentile} className="h-3 rounded-full bg-slate-100" />
        </div>

        <div className="flex items-center gap-3 bg-blue-50 p-4 rounded-2xl border border-blue-100/50">
           <TrendingUp className="h-4 w-4 text-blue-600" />
           <p className="text-[10px] font-bold text-blue-700 leading-tight">
             You're outperforming {Math.round(percentile)}% of students who joined in your cohort.
           </p>
        </div>
      </CardContent>
    </Card>
  );
}
