"use client";

import { useSession } from "next-auth/react";
import { Users, GraduationCap, TrendingUp, BookOpen, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TeacherDashboard() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Teacher Portal</h1>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-1">
              Monitoring Batch Performance
            </p>
          </div>
          <Badge className="bg-orange-100 text-orange-600 border-orange-200 px-4 py-1 font-black uppercase text-[10px]">
             Teacher Access
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           <Card className="border-none shadow-lg rounded-3xl">
             <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Active Batches</CardDescription>
               <CardTitle className="text-3xl font-black">2</CardTitle>
             </CardHeader>
           </Card>
           <Card className="border-none shadow-lg rounded-3xl">
             <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Total Students</CardDescription>
               <CardTitle className="text-3xl font-black">124</CardTitle>
             </CardHeader>
           </Card>
           <Card className="border-none shadow-lg rounded-3xl">
             <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Batch Accuracy</CardDescription>
               <CardTitle className="text-3xl font-black text-emerald-600">68.4%</CardTitle>
             </CardHeader>
           </Card>
           <Card className="border-none shadow-lg rounded-3xl">
             <CardHeader className="pb-2">
               <CardDescription className="text-[10px] font-black uppercase tracking-widest">Test Coverage</CardDescription>
               <CardTitle className="text-3xl font-black">92%</CardTitle>
             </CardHeader>
           </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-8 border-b border-slate-50">
               <div className="flex items-center gap-3">
                 <Users className="h-6 w-6 text-orange-500" />
                 <CardTitle className="text-xl font-black uppercase tracking-tight">Assigned Batches</CardTitle>
               </div>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y divide-slate-50">
                  {[
                    { name: "SSC CGL 2026 - Morning", students: 64, accuracy: 72, trend: "+4%" },
                    { name: "RRB NTPC - Evening", students: 60, accuracy: 65, trend: "-2%" }
                  ].map((batch, i) => (
                    <div key={i} className="p-8 hover:bg-slate-50 transition-colors flex items-center justify-between">
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-600">
                             <BookOpen className="h-6 w-6" />
                          </div>
                          <div>
                             <h4 className="font-bold text-slate-800">{batch.name}</h4>
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{batch.students} Students Enrolled</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <div className="text-lg font-black text-slate-900">{batch.accuracy}%</div>
                          <div className={`text-[10px] font-black uppercase ${batch.trend.startsWith("+") ? "text-emerald-600" : "text-rose-600"}`}>
                             {batch.trend} vs last month
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-xl rounded-[2.5rem] bg-slate-900 text-white">
            <CardHeader className="p-8 pb-4">
               <div className="flex items-center gap-3">
                 <TrendingUp className="h-6 w-6 text-orange-400" />
                 <CardTitle className="text-lg font-black uppercase tracking-tight">Batch Insights</CardTitle>
               </div>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
               <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400 mb-2">Common Weakness</h5>
                  <p className="font-bold text-slate-200">Geometry - Triangle Congruency</p>
                  <p className="text-xs text-slate-400 mt-1 italic">42% of students missed this topic in the last mock.</p>
               </div>
               <div className="p-6 bg-white/5 rounded-2xl border border-white/10">
                  <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 mb-2">Top Performer</h5>
                  <p className="font-bold text-slate-200">Aditya Verma (Batch A)</p>
                  <p className="text-xs text-slate-400 mt-1">Maintained 94% accuracy over 12 tests.</p>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
