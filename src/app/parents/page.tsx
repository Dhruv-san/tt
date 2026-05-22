import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Target,
  TrendingUp,
  Clock,
  MessageSquare,
  FileText,
  ChevronRight
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { calculateIntelligenceMetrics } from "@/lib/analytics";

export default async function ParentPortal() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'PARENT') redirect("/login");

  // In a real system, we'd fetch linked students
  const parentLinks: any = await (db as any).parentAccount.findMany({
    where: { parentUserId: (session.user as any).id },
    include: {
      student: {
        include: {
          attempts: {
            where: { completed: true },
            include: {
              test: { include: { questions: true } }
            },
            orderBy: { createdAt: 'desc' }
          }
        }
      },
      institute: true
    }
  });

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="container mx-auto py-12 px-6 max-w-7xl">
        <div className="flex items-center gap-4 mb-12">
           <div className="w-12 h-12 rounded-2xl bg-rose-500 flex items-center justify-center text-white shadow-lg">
              <Heart size={24} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Parent Portal</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tracking your child&apos;s academic journey</p>
           </div>
        </div>

        <div className="space-y-12">
           {parentLinks.map((link: any) => {
              const student = link.student;
              const questionsByTestId: Record<string, any[]> = {};
              student.attempts.forEach((a: any) => {
                questionsByTestId[a.testId] = a.test.questions;
              });
              const metrics = calculateIntelligenceMetrics(student.attempts, questionsByTestId);

              return (
                <div key={student.id} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                   <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-white p-10 rounded-[3rem] shadow-xl">
                      <div className="flex items-center gap-6">
                         <div className="w-20 h-20 rounded-[2rem] bg-slate-100 flex items-center justify-center text-slate-400 font-black text-2xl uppercase">
                            {student.name?.charAt(0)}
                         </div>
                         <div>
                            <div className="flex items-center gap-3 mb-1">
                               <h2 className="text-3xl font-black text-slate-800 uppercase">{student.name}</h2>
                               <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] uppercase px-3 py-1">
                                  {link.institute.displayName}
                               </Badge>
                            </div>
                            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Class X • SSC CGL Aspirant</p>
                         </div>
                      </div>
                      <div className="flex gap-4">
                         <div className="text-center px-6">
                            <div className="text-3xl font-black text-emerald-600">{Math.round(metrics.overallAccuracy)}%</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg. Accuracy</div>
                         </div>
                         <div className="w-px h-10 bg-slate-100 self-center" />
                         <div className="text-center px-6">
                            <div className="text-3xl font-black text-blue-600">{student.attempts.length}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tests Taken</div>
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <Card className="border-none shadow-xl rounded-[2.5rem] bg-white lg:col-span-2 overflow-hidden">
                         <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
                            <CardTitle className="text-sm font-black uppercase text-slate-500 tracking-widest flex items-center gap-2">
                               <TrendingUp size={16} className="text-emerald-500" /> Improvement trajectory
                            </CardTitle>
                         </CardHeader>
                         <CardContent className="p-8 h-64 flex items-center justify-center text-slate-300 italic font-medium">
                            [Interactive Performance Graph - Coming Soon]
                         </CardContent>
                      </Card>

                      <div className="space-y-8">
                         <Card className="border-none shadow-xl rounded-[2.5rem] bg-slate-900 text-white overflow-hidden">
                            <CardContent className="p-8">
                               <div className="flex items-center gap-3 mb-6">
                                  <MessageSquare className="text-emerald-400" size={20} />
                                  <h3 className="font-black uppercase tracking-tight italic">Teacher&apos;s Note</h3>
                               </div>
                               <p className="text-sm font-medium text-slate-300 leading-relaxed italic mb-8">
                                  "{student.name} is showing excellent progress in Mathematics. We recommend focusing on Verbal Reasoning this week to balance the scores."
                               </p>
                               <div className="flex items-center gap-3 border-t border-white/10 pt-6">
                                  <div className="w-8 h-8 rounded-full bg-white/10" />
                                  <div className="text-[10px] font-black uppercase text-slate-400">Mentor: Mr. Dhruv</div>
                               </div>
                            </CardContent>
                         </Card>

                         <Card className="border-none shadow-xl rounded-[2.5rem] bg-white border border-emerald-100 overflow-hidden">
                            <CardContent className="p-8">
                               <div className="flex justify-between items-center mb-6">
                                  <div className="text-xs font-black uppercase tracking-widest text-slate-400">Monthly Report</div>
                                  <Badge className="bg-emerald-500 text-white border-none font-black text-[8px] uppercase">READY</Badge>
                               </div>
                               <h3 className="text-xl font-black text-slate-800 uppercase mb-4">JUNE 2026 ANALYSIS</h3>
                               <Button className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 font-black uppercase text-xs tracking-widest">
                                  <FileText className="mr-2 h-4 w-4" /> DOWNLOAD PDF REPORT
                               </Button>
                            </CardContent>
                         </Card>
                      </div>
                   </div>
                </div>
              );
           })}

           {parentLinks.length === 0 && (
             <div className="py-40 text-center">
                <Target size={64} className="mx-auto text-slate-200 mb-8" />
                <h3 className="text-2xl font-black text-slate-800 uppercase mb-2">No Student Linked</h3>
                <p className="text-slate-400 font-medium max-w-sm mx-auto">
                   Please provide the activation code sent to your phone to link your child&apos;s academic profile.
                </p>
             </div>
           )}
        </div>
      </div>
    </div>
  );
}
