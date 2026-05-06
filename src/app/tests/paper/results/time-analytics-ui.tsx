"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, Zap, AlertTriangle, Info, TrendingDown, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface TimeAnalyticsProps {
  analysis: any[];
  projection?: any;
}

export function TimeAnalyticsView({ analysis, projection }: TimeAnalyticsProps) {
  if (analysis.length === 0) return null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3">
        <Clock className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Time Intelligence</h2>
      </div>

      {projection && (
        <Card className={`border-none shadow-xl rounded-[2.5rem] overflow-hidden relative group ${
          projection.timeoutRisk === 'critical' ? 'bg-rose-600 text-white' :
          projection.timeoutRisk === 'moderate' ? 'bg-amber-500 text-white' :
          'bg-emerald-600 text-white'
        }`}>
          <CardContent className="p-8 md:p-10">
            <div className="flex flex-col md:flex-row items-center gap-8">
               <div className="w-20 h-20 rounded-3xl bg-white/20 flex items-center justify-center shrink-0">
                  <AlertTriangle size={40} />
               </div>
               <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-2">Can You Afford This Pace?</h3>
                  <p className="text-lg font-medium opacity-90 leading-relaxed">
                    At your current speed, you&apos;d run out of time with <span className="font-black underline">{projection.questionsNotReached} questions</span> unattempted in the real exam.
                    That&apos;s approximately <span className="font-black">{(projection.questionsNotReached * 2).toFixed(0)} marks</span> left on the table.
                  </p>
               </div>
               <div className="shrink-0 bg-white/10 px-6 py-4 rounded-2xl border border-white/20 backdrop-blur-sm">
                  <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Timeout Risk</div>
                  <div className="text-xl font-black uppercase">{projection.timeoutRisk}</div>
               </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {analysis.map((item) => (
          <Card key={item.topic} className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden border border-slate-50 group hover:shadow-2xl transition-all">
            <CardHeader className="p-8 pb-4">
               <div className="flex justify-between items-start">
                  <h3 className="text-lg font-black text-slate-800 uppercase line-clamp-1">{item.topic}</h3>
                  {item.isSpeedTrap && (
                    <Badge className="bg-rose-100 text-rose-600 border-none text-[8px] font-black uppercase tracking-tighter animate-pulse">
                      Speed Trap
                    </Badge>
                  )}
               </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              <div className="flex items-end justify-between">
                 <div>
                    <div className="text-3xl font-black text-slate-800">{Math.round(item.userAvg)}s</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Time / Q</div>
                 </div>
                 <div className="text-right">
                    <div className="text-sm font-bold text-slate-500">{Math.round(item.globalAvg)}s</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Avg</div>
                 </div>
              </div>

              <div className="pt-4 border-t border-slate-50">
                 {item.userAvg > item.globalAvg ? (
                   <div className="flex items-center gap-2 text-rose-500">
                      <TrendingDown size={14} />
                      <span className="text-[10px] font-black uppercase tracking-tight">Slowed by {Math.round((item.userAvg/item.globalAvg - 1)*100)}% vs Peers</span>
                   </div>
                 ) : (
                   <div className="flex items-center gap-2 text-emerald-500">
                      <TrendingUp size={14} />
                      <span className="text-[10px] font-black uppercase tracking-tight">Faster than {Math.round((1 - item.userAvg/item.globalAvg)*100)}% of Peers</span>
                   </div>
                 )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
