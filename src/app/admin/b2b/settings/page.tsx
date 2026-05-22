import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getInstituteData } from "@/lib/actions/institute-actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Palette, Globe, Image as ImageIcon } from "lucide-react";

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') redirect("/dashboard");

  const institute = await getInstituteData((session.user as any).primaryInstituteId);

  return (
    <div className="container mx-auto py-10 px-6 max-w-4xl">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
          <Palette size={20} />
        </div>
        <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">White-Label Settings</h1>
      </div>

      <div className="space-y-8">
        <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden border border-slate-100">
           <CardHeader className="p-10 bg-slate-50 border-b border-slate-100">
              <CardTitle className="text-xl font-black uppercase">Branding & Identity</CardTitle>
              <CardDescription className="font-medium">Customize how your students see the platform.</CardDescription>
           </CardHeader>
           <CardContent className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Primary Theme Color</Label>
                    <div className="flex gap-3">
                       <div className="w-12 h-12 rounded-xl border shadow-inner" style={{ backgroundColor: institute.primaryColor }} />
                       <Input defaultValue={institute.primaryColor} className="h-12 rounded-xl font-mono font-bold" />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Secondary Color</Label>
                    <div className="flex gap-3">
                       <div className="w-12 h-12 rounded-xl border shadow-inner" style={{ backgroundColor: institute.secondaryColor }} />
                       <Input defaultValue={institute.secondaryColor} className="h-12 rounded-xl font-mono font-bold" />
                    </div>
                 </div>
              </div>

              <div className="space-y-2">
                 <Label className="text-xs font-black uppercase tracking-widest text-slate-400">Institute Logo</Label>
                 <div className="p-8 border-2 border-dashed border-slate-100 rounded-[2rem] flex flex-col items-center justify-center bg-slate-50/50">
                    <ImageIcon className="h-10 w-10 text-slate-200 mb-4" />
                    <Button variant="outline" className="rounded-xl font-bold bg-white h-10 px-6 border-2">Upload New Logo</Button>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-4">Recommended: 200x200px (PNG/SVG)</p>
                 </div>
              </div>

              <Button className="w-full h-14 bg-slate-900 hover:bg-slate-800 text-white font-black text-lg rounded-2xl shadow-xl transition-all active:scale-[0.98]">
                 SAVE BRANDING CHANGES
              </Button>
           </CardContent>
        </Card>

        <Card className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden border border-slate-100">
           <CardHeader className="p-10 bg-slate-50 border-b border-slate-100">
              <CardTitle className="text-xl font-black uppercase">Domain & Access</CardTitle>
           </CardHeader>
           <CardContent className="p-10">
              <div className="flex items-center justify-between p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                 <div className="flex items-center gap-4">
                    <Globe className="text-emerald-600" />
                    <div>
                       <div className="font-black text-emerald-900 uppercase text-sm">{institute.subdomain}.scorevault.in</div>
                       <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Active & SSL Protected</div>
                    </div>
                 </div>
                 <Badge className="bg-emerald-500 text-white border-none font-black text-[10px] uppercase px-3 py-1">LIVE</Badge>
              </div>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
