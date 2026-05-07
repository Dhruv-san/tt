"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Zap, TrendingUp, TrendingDown, Minus } from "lucide-react";

interface MomentumGaugeProps {
  score: number;
  previousScore?: number;
}

export function MomentumGauge({ score, previousScore }: MomentumGaugeProps) {
  const trend = previousScore ? (score > previousScore ? 'up' : score < previousScore ? 'down' : 'stable') : 'stable';

  const getColor = (s: number) => {
    if (s < 30) return "text-rose-500";
    if (s < 60) return "text-amber-500";
    return "text-emerald-500";
  };

  const getBgColor = (s: number) => {
    if (s < 30) return "bg-rose-500";
    if (s < 60) return "bg-amber-500";
    return "bg-emerald-500";
  };

  return (
    <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden relative group hover:shadow-2xl transition-all">
      <CardHeader className="p-8 pb-4">
        <div className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-emerald-600" />
          <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-500">Momentum</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-8 pt-0 flex flex-col items-center text-center">
        <div className="relative w-32 h-32 flex items-center justify-center mb-6">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              className="text-slate-100"
            />
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              strokeDasharray={364.4}
              strokeDashoffset={364.4 - (364.4 * score) / 100}
              className={`${getColor(score)} transition-all duration-1000`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-black ${getColor(score)}`}>{Math.round(score)}</span>
            <div className="flex items-center gap-1">
               {trend === 'up' && <TrendingUp size={12} className="text-emerald-500" />}
               {trend === 'down' && <TrendingDown size={12} className="text-rose-500" />}
               {trend === 'stable' && <Minus size={12} className="text-slate-300" />}
            </div>
          </div>
        </div>

        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 max-w-[150px]">
          {score > 60 ? "You're on fire! Keep the streak alive." : score > 30 ? "Picking up pace. Don't stop now." : "Daily practice will boost your momentum."}
        </p>
      </CardContent>
    </Card>
  );
}
