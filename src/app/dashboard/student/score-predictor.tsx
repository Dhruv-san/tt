"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Target, TrendingUp, TrendingDown, Clock, Info } from "lucide-react";
import { PredictionResult } from "@/lib/score-predictor";

interface ScorePredictorCardProps {
  prediction: PredictionResult;
}

export function ScorePredictorCard({ prediction }: ScorePredictorCardProps) {
  const { scoreLow, scoreHigh, confidence, trendDirection, daysToTargetScore, targetScore } = prediction;

  const getConfidenceColor = (c: string) => {
    if (c === 'high') return "bg-emerald-100 text-emerald-700";
    if (c === 'medium') return "bg-blue-100 text-blue-700";
    return "bg-slate-100 text-slate-700";
  };

  return (
    <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden relative group hover:shadow-2xl transition-all">
      <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
         <Target size={120} />
      </div>

      <CardHeader className="p-8 pb-4">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-2">
             <Target className="h-5 w-5 text-emerald-600" />
             <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-500">Score Predictor</CardTitle>
           </div>
           <Badge className={`font-black text-[8px] uppercase px-2 py-0.5 ${getConfidenceColor(confidence)}`}>
             Confidence: {confidence}
           </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-8 pt-0 space-y-6">
        <div>
           <div className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Estimated Exam Range</div>
           <div className="text-4xl font-black text-slate-800">
             {scoreLow} – {scoreHigh}
           </div>
           <p className="text-[10px] font-bold text-slate-400 mt-2">
             Projected out of {targetScore} marks based on your last mock sessions.
           </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-1.5 mb-1">
                 {trendDirection === 'improving' ? <TrendingUp size={12} className="text-emerald-500" /> : <TrendingDown size={12} className="text-rose-500" />}
                 <span className="text-[10px] font-black uppercase text-slate-400">Trend</span>
              </div>
              <div className="text-sm font-black text-slate-700 uppercase">{trendDirection}</div>
           </div>
           <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-1.5 mb-1">
                 <Clock size={12} className="text-blue-500" />
                 <span className="text-[10px] font-black uppercase text-slate-400">Forecast</span>
              </div>
              <div className="text-sm font-black text-slate-700 uppercase">
                {daysToTargetScore ? `~${Math.ceil(daysToTargetScore / 7)} Weeks` : 'Steady'}
              </div>
           </div>
        </div>

        {daysToTargetScore && (
          <div className="flex items-start gap-3 bg-emerald-50 p-4 rounded-2xl border border-emerald-100/50">
             <Info className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
             <p className="text-[10px] font-bold text-emerald-700 leading-tight">
               At your current improvement rate, you could reach the {targetScore} cutoff in approximately {Math.ceil(daysToTargetScore / 7)} weeks.
             </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
