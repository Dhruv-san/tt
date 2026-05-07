"use client";

import { useSession } from "next-auth/react";
import { UserCircle, GraduationCap, TrendingUp, Calendar, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function ParentDashboard() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Parent Portal</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">
              Monitoring Your Child's Progress
            </p>
          </div>
          <Badge className="bg-rose-100 text-rose-600 border-rose-200 px-4 py-1 font-black uppercase text-[10px]">
             Parental Access
          </Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <Card className="lg:col-span-2 border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden">
             <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <UserCircle className="h-6 w-6 text-rose-500" />
                  <div>
                    <CardTitle className="text-xl font-black uppercase tracking-tight">Aryan's Performance</CardTitle>
                    <CardDescription className="text-[10px] font-black uppercase tracking-widest">SSC CGL Aspirant</CardDescription>
                  </div>
                </div>
                <Badge className="bg-emerald-100 text-emerald-600 font-black uppercase px-3 py-1">Improving</Badge>
             </CardHeader>
             <CardContent className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                   <div className="p-6 bg-slate-50 rounded-3xl">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Accuracy</p>
                      <p className="text-3xl font-black text-slate-900">74%</p>
                   </div>
                   <div className="p-6 bg-slate-50 rounded-3xl">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mock Tests</p>
                      <p className="text-3xl font-black text-slate-900">18</p>
                   </div>
                   <div className="p-6 bg-slate-50 rounded-3xl">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Platform Rank</p>
                      <p className="text-3xl font-black text-emerald-600">Top 15%</p>
                   </div>
                </div>

                <div className="space-y-4">
                   <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Subject-wise Mastery</h4>
                   <div className="space-y-3">
                      {[
                        { subject: "Mathematics", score: 82 },
                        { subject: "Reasoning", score: 88 },
                        { subject: "English", score: 64 },
                        { subject: "General Awareness", score: 52 }
                      ].map(s => (
                        <div key={s.subject} className="space-y-1">
                           <div className="flex justify-between text-[10px] font-black uppercase tracking-wider">
                              <span>{s.subject}</span>
                              <span className={s.score > 70 ? "text-emerald-600" : "text-amber-600"}>{s.score}%</span>
                           </div>
                           <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                              <div className={`h-full ${s.score > 70 ? "bg-emerald-500" : "bg-amber-500"} transition-all`} style={{ width: `${s.score}%` }} />
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             </CardContent>
           </Card>

           <div className="space-y-8">
             <Card className="border-none shadow-xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden relative">
               <CardHeader className="p-8 pb-4">
                 <div className="flex items-center gap-3">
                    <Calendar className="h-6 w-6 text-rose-400" />
                    <CardTitle className="text-lg font-black uppercase tracking-tight">Monthly Reports</CardTitle>
                 </div>
               </CardHeader>
               <CardContent className="p-8 pt-0 space-y-4">
                  {[
                    { month: "January 2026", status: "Generated" },
                    { month: "December 2025", status: "Generated" }
                  ].map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                       <span className="text-sm font-bold">{r.month}</span>
                       <Button size="sm" variant="ghost" className="h-8 text-xs font-black uppercase text-emerald-400 hover:text-emerald-300">
                          <FileText className="h-4 w-4 mr-2" /> View
                       </Button>
                    </div>
                  ))}
               </CardContent>
             </Card>

             <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden p-8 text-center">
                <div className="w-16 h-16 bg-rose-50 rounded-3xl flex items-center justify-center text-rose-500 mx-auto mb-6">
                   <TrendingUp className="h-8 w-8" />
                </div>
                <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-2">Growth Analysis</h4>
                <p className="text-xs text-slate-400 font-bold leading-relaxed">
                   Aryan has shown a 12% improvement in speed over the last 30 days. Focus is now on English vocabulary.
                </p>
             </Card>
           </div>
        </div>
      </div>
    </div>
  );
}
