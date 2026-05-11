import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getInstituteData } from "@/lib/actions/institute-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Building2,
  Users,
  Layers,
  LayoutDashboard,
  Settings,
  Plus
} from "lucide-react";
import Link from "next/link";

export default async function B2BAdminPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') {
    // If not an owner, maybe they need to sign up
    if (session?.user && !(session.user as any).primaryInstituteId) {
       return (
         <div className="container mx-auto py-20 px-6 text-center">
            <Building2 className="h-16 w-16 mx-auto mb-6 text-emerald-600" />
            <h1 className="text-4xl font-black uppercase mb-4">Partner with ScoreVault</h1>
            <p className="text-slate-500 max-w-lg mx-auto mb-10">
              Transform your coaching center with white-labeled AI analytics.
              Manage batches, track student progress, and send automated reports to parents.
            </p>
            <Button asChild size="lg" className="rounded-2xl font-black h-14 px-10 shadow-xl shadow-emerald-200">
               <Link href="/admin/b2b/onboarding">GET STARTED</Link>
            </Button>
         </div>
       );
    }
    redirect("/dashboard");
  }

  const institute = await getInstituteData((session.user as any).primaryInstituteId);

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="container mx-auto py-10 px-6 max-w-7xl">
        <div className="flex justify-between items-center mb-12">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg">
                <LayoutDashboard size={24} />
             </div>
             <div>
                <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">{institute.displayName}</h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{institute.subdomain}.scorevault.in</p>
             </div>
          </div>
          <div className="flex gap-3">
             <Button variant="outline" className="rounded-xl font-bold border-2">
                <Settings className="mr-2 h-4 w-4" /> White-Label Settings
             </Button>
             <Button className="rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
                <Plus className="mr-2 h-4 w-4" /> Create New Batch
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
           <Card className="border-none shadow-xl rounded-[2.5rem] bg-white">
              <CardContent className="p-8">
                 <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-2xl bg-blue-50 text-blue-600">
                       <Users size={24} />
                    </div>
                    <div>
                       <div className="text-2xl font-black text-slate-800">{institute.members.length}</div>
                       <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Active Students</div>
                    </div>
                 </div>
                 <div className="text-[10px] font-bold text-slate-400">Limit: {institute.monthlyStudentLimit} students</div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-xl rounded-[2.5rem] bg-white">
              <CardContent className="p-8">
                 <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-2xl bg-amber-50 text-amber-600">
                       <Layers size={24} />
                    </div>
                    <div>
                       <div className="text-2xl font-black text-slate-800">{institute.batches.length}</div>
                       <div className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Live Batches</div>
                    </div>
                 </div>
                 <div className="text-[10px] font-bold text-slate-400">Avg. Accuracy: 64%</div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-xl rounded-[2.5rem] bg-emerald-600 text-white">
              <CardContent className="p-8">
                 <div className="text-xs font-black uppercase tracking-widest opacity-80 mb-1">Plan</div>
                 <div className="text-2xl font-black uppercase mb-4">{institute.planType}</div>
                 <Button variant="secondary" className="w-full bg-white/20 hover:bg-white/30 text-white border-none rounded-xl font-bold h-10">
                    Upgrade Account
                 </Button>
              </CardContent>
           </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <Card className="border-none shadow-xl rounded-[3rem] bg-white overflow-hidden">
              <CardHeader className="p-8 border-b border-slate-50">
                 <CardTitle className="text-xl font-black uppercase tracking-tight">Active Batches</CardTitle>
              </CardHeader>
              <CardContent className="p-8">
                 {institute.batches.length > 0 ? (
                    <div className="space-y-4">
                       {institute.batches.map((batch: any) => (
                          <div key={batch.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex justify-between items-center">
                             <div>
                                <h4 className="font-black text-slate-800 uppercase">{batch.name}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{batch.examType}</p>
                             </div>
                             <Button variant="ghost" className="font-bold text-emerald-600">Manage</Button>
                          </div>
                       ))}
                    </div>
                 ) : (
                    <div className="text-center py-10">
                       <p className="text-slate-400 font-bold uppercase tracking-widest text-xs italic">No batches created yet</p>
                    </div>
                 )}
              </CardContent>
           </Card>

           <Card className="border-none shadow-xl rounded-[3rem] bg-slate-900 text-white overflow-hidden">
              <CardHeader className="p-8">
                 <CardTitle className="text-xl font-black uppercase tracking-tight">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="px-8 pb-8">
                 <div className="space-y-6">
                    <div className="flex gap-4 items-start">
                       <div className="h-2 w-2 rounded-full bg-emerald-500 mt-1.5" />
                       <p className="text-sm font-medium text-slate-300">New student enrolled in SSC CGL Batch A.</p>
                    </div>
                    <div className="flex gap-4 items-start">
                       <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5" />
                       <p className="text-sm font-medium text-slate-300">Mock test "Week 8 Full" completed by 12 students.</p>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
