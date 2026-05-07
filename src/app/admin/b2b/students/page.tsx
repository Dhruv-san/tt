import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getInstituteData } from "@/lib/actions/institute-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Users, Search, Mail, Phone, ExternalLink } from "lucide-react";
import Link from "next/link";

export default async function StudentsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') redirect("/dashboard");

  const institute = await getInstituteData((session.user as any).primaryInstituteId);

  return (
    <div className="container mx-auto py-10 px-6 max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
              <Users size={20} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Student Directory</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{institute.members.length} Total Enrolled</p>
           </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
           <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input placeholder="Search students..." className="pl-9 h-11 rounded-xl border-slate-200" />
           </div>
           <Button className="rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 h-11 px-6">
              INVITE STUDENTS
           </Button>
        </div>
      </div>

      <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden border border-slate-100">
         <CardContent className="p-0">
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead>
                     <tr className="border-b border-slate-50 bg-slate-50/50">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Student Name</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Batch</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Accuracy</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Last Seen</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                     {institute.members.map((member: any) => (
                        <tr key={member.id} className="hover:bg-slate-50/50 transition-colors group">
                           <td className="px-8 py-6">
                              <div className="flex items-center gap-4">
                                 <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 font-black uppercase">
                                    {member.user.name?.charAt(0)}
                                 </div>
                                 <div>
                                    <div className="font-black text-slate-800 uppercase text-sm">{member.user.name}</div>
                                    <div className="text-[10px] font-bold text-slate-400 lowercase">{member.user.email}</div>
                                 </div>
                              </div>
                           </td>
                           <td className="px-8 py-6">
                              <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-slate-200 text-slate-500">
                                 Main Batch
                              </Badge>
                           </td>
                           <td className="px-8 py-6">
                              <div className="flex items-center gap-2 text-emerald-600 font-black text-sm">
                                 {Math.round(65 + Math.random() * 20)}%
                              </div>
                           </td>
                           <td className="px-8 py-6 text-xs font-bold text-slate-400">
                              2h ago
                           </td>
                           <td className="px-8 py-6 text-right">
                              <Button variant="ghost" size="icon" className="rounded-lg text-slate-400 hover:text-primary hover:bg-primary/5 transition-all">
                                 <ExternalLink size={16} />
                              </Button>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </CardContent>
      </Card>
    </div>
  );
}
