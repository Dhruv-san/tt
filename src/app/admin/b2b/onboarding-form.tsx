"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { createInstitute } from "@/lib/actions/institute-actions";
import { useRouter } from "next/navigation";
import { Building2, Globe, Mail, Loader2 } from "lucide-react";

export function OnboardingForm() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const result = await createInstitute(formData);
      if (result.success) {
        toast.success("Institute created successfully!");
        router.push("/admin/b2b");
      } else {
        toast.error(result.error || "Failed to create institute");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="max-w-xl mx-auto border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
      <CardHeader className="bg-slate-900 text-white p-10">
        <CardTitle className="text-3xl font-black uppercase tracking-tight">Launch Your Institute</CardTitle>
        <CardDescription className="text-slate-400 font-medium mt-2">
          Set up your white-labeled ScoreVault version in seconds.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-10">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Institute Name</Label>
            <div className="relative">
               <Building2 className="absolute left-3 top-3 h-5 w-5 text-slate-300" />
               <Input
                 name="name"
                 placeholder="e.g. Lucknow IAS Academy"
                 className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 font-bold"
                 required
               />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Desired Subdomain</Label>
            <div className="relative">
               <Globe className="absolute left-3 top-3 h-5 w-5 text-slate-300" />
               <Input
                 name="subdomain"
                 placeholder="lucknow-ias"
                 className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 font-bold"
                 required
               />
               <div className="absolute right-3 top-3.5 text-xs font-black text-slate-300">.scorevault.in</div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Contact Email</Label>
            <div className="relative">
               <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-300" />
               <Input
                 name="email"
                 type="email"
                 placeholder="admin@institute.com"
                 className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 font-bold"
                 required
               />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg rounded-2xl shadow-xl shadow-emerald-200 transition-all active:scale-[0.98] mt-4"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : "CREATE INSTITUTE"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
