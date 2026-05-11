import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getInstituteData } from "@/lib/actions/institute-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Plus, Calendar, Users, ChevronRight } from "lucide-react";
import Link from "next/link";

export default async function BatchesPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') redirect("/dashboard");

  const institute = await getInstituteData((session.user as any).primaryInstituteId);

  return (
    <div className="container mx-auto py-10 px-6 max-w-7xl">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-lg">
              <Layers size={20} />
           </div>
           <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Manage Batches</h1>
        </div>
        <Button className="rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
           <Plus className="mr-2 h-4 w-4" /> NEW BATCH
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
         {institute.batches.map((batch: any) => (
           <Card key={batch.id} className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden group hover:shadow-2xl transition-all border border-transparent hover:border-slate-100">
              <CardContent className="p-0">
                 <div className="flex flex-col md:flex-row">
                    <div className="p-8 flex-1">
                       <div className="flex items-center gap-3 mb-4">
                          <Badge className="bg-amber-50 text-amber-600 border-amber-100 font-black text-[10px] uppercase tracking-widest px-3 py-1">
                             {batch.examType}
                          </Badge>
                          <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[10px] uppercase tracking-widest">
                             <Calendar size={12} /> Live until {new Date(batch.endDate).toLocaleDateString()}
                          </div>
                       </div>
                       <h3 className="text-2xl font-black text-slate-800 uppercase mb-2">{batch.name}</h3>
                       <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                             <Users size={16} className="text-slate-400" />
                             <span className="font-bold text-slate-600">{batch.strength} Students Enrolled</span>
                          </div>
                          <div className="flex items-center gap-2 text-emerald-600">
                             <TrendingUp size={16} />
                             <span className="font-bold">↑ 4% Performance</span>
                          </div>
                       </div>
                    </div>
                    <div className="bg-slate-50 p-8 flex items-center justify-center border-l border-slate-100">
                       <Button asChild variant="ghost" className="rounded-xl font-bold text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all px-8 h-12">
                          <Link href={`/admin/b2b/batches/${batch.id}`}>
                             VIEW DETAILS <ChevronRight className="ml-2 h-4 w-4" />
                          </Link>
                       </Button>
                    </div>
                 </div>
              </CardContent>
           </Card>
         ))}
      </div>
    </div>
  );
}

function TrendingUp({ size, className }: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="22 7 13.5 16 8.5 11 2 21"/><polyline points="16 7 22 7 22 13"/>
    </svg>
  );
}
