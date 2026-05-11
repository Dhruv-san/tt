"use client";

import { Card, CardContent } from "@/components/ui/card";
import { BarChart3, TrendingUp, Users, BookOpen } from "lucide-react";

interface InstituteAnalyticsProps {
  stats: {
    students: number;
    tests: number;
    avgAccuracy: number;
    growth: number;
  }
}

export function AnalyticsSummary({ stats }: InstituteAnalyticsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
       <Card className="border-none shadow-lg rounded-3xl bg-white border border-slate-50">
          <CardContent className="p-6">
             <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600">
                   <Users size={20} />
                </div>
                <div>
                   <div className="text-2xl font-black text-slate-800">{stats.students}</div>
                   <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Students</div>
                </div>
             </div>
          </CardContent>
       </Card>

       <Card className="border-none shadow-lg rounded-3xl bg-white border border-slate-50">
          <CardContent className="p-6">
             <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                   <BookOpen size={20} />
                </div>
                <div>
                   <div className="text-2xl font-black text-slate-800">{stats.tests}</div>
                   <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Tests Conducted</div>
                </div>
             </div>
          </CardContent>
       </Card>

       <Card className="border-none shadow-lg rounded-3xl bg-white border border-slate-50">
          <CardContent className="p-6">
             <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
                   <BarChart3 size={20} />
                </div>
                <div>
                   <div className="text-2xl font-black text-slate-800">{stats.avgAccuracy}%</div>
                   <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Avg. Accuracy</div>
                </div>
             </div>
          </CardContent>
       </Card>

       <Card className="border-none shadow-lg rounded-3xl bg-emerald-600 text-white">
          <CardContent className="p-6">
             <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-white/20">
                   <TrendingUp size={20} />
                </div>
                <div>
                   <div className="text-2xl font-black">+{stats.growth}%</div>
                   <div className="text-[10px] font-black uppercase opacity-80 tracking-widest">Monthly Growth</div>
                </div>
             </div>
          </CardContent>
       </Card>
    </div>
  );
}
