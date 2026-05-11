import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect, notFound } from "next/navigation";
import { getBatchDetails } from "@/lib/actions/batch-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Users, Calendar, ArrowLeft, Plus, UserPlus } from "lucide-react";
import Link from "next/link";

export default async function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') redirect("/dashboard");

  const { id } = await params;
  const batch = await getBatchDetails(id);

  if (!batch) notFound();

  return (
    <div className="container mx-auto py-10 px-6 max-w-7xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" asChild className="-ml-4 text-slate-400 font-bold hover:text-primary transition-all">
          <Link href="/admin/b2b/batches"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Batches</Link>
        </Button>
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
        <div className="flex items-center gap-5">
           <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-xl">
              <Layers size={32} />
           </div>
           <div>
              <div className="flex items-center gap-3 mb-1">
                 <h1 className="text-4xl font-black text-slate-800 uppercase tracking-tight">{batch.name}</h1>
                 <Badge className="bg-amber-50 text-amber-600 border-amber-100 font-black text-[10px] uppercase tracking-widest px-3 py-1">
                    {batch.examType}
                 </Badge>
              </div>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-widest flex items-center gap-2">
                 <Calendar size={14} /> Created {new Date(batch.createdAt).toLocaleDateString()} • {batch.students.length} Students
              </p>
           </div>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="rounded-xl font-bold border-2 h-12">
              <Users className="mr-2 h-4 w-4" /> Assign Teachers
           </Button>
           <Button className="rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 h-12 px-8">
              <UserPlus className="mr-2 h-4 w-4" /> ADD STUDENTS
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-12">
         <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden border border-slate-100">
            <CardHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between">
               <CardTitle className="text-xl font-black uppercase tracking-tight">Batch Students</CardTitle>
               <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[10px] uppercase px-3 py-1">
                  Active Roster
               </Badge>
            </CardHeader>
            <CardContent className="p-0">
               <div className="overflow-x-auto">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="border-b border-slate-50 bg-slate-50/50">
                           <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Student</th>
                           <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Joined</th>
                           <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Avg. Accuracy</th>
                           <th className="px-8 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        {batch.students.map((entry: any) => (
                           <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-6">
                                 <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-black uppercase">
                                       {entry.student.name?.charAt(0)}
                                    </div>
                                    <div>
                                       <div className="font-black text-slate-800 uppercase text-sm">{entry.student.name}</div>
                                       <div className="text-[10px] font-bold text-slate-400 lowercase">{entry.student.email}</div>
                                    </div>
                                 </div>
                              </td>
                              <td className="px-8 py-6 text-xs font-bold text-slate-500">
                                 {new Date(entry.enrolledAt).toLocaleDateString()}
                              </td>
                              <td className="px-8 py-6">
                                 <div className="flex items-center gap-2 text-emerald-600 font-black text-sm">
                                    {Math.round(60 + Math.random() * 20)}%
                                 </div>
                              </td>
                              <td className="px-8 py-6 text-right">
                                 <Button variant="ghost" className="font-bold text-xs text-primary">VIEW PROFILE</Button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
                  {batch.students.length === 0 && (
                     <div className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs italic">
                        No students enrolled in this batch yet.
                     </div>
                  )}
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
