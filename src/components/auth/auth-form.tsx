"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import { GraduationCap, Mail, Lock, User, Target, Loader2 } from "lucide-react";

export function AuthForm({ type }: { type: "login" | "register" }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    targetExam: "",
    customExamName: "",
  });
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (type === "register") {
        let diagnosticResults = null;
        try {
          const diagnosticResultsRaw = localStorage.getItem('diagnostic_results');
          if (diagnosticResultsRaw) {
            diagnosticResults = JSON.parse(diagnosticResultsRaw);
          }
        } catch (e) {
          console.warn("Failed to retrieve diagnostic results during registration");
        }

        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...formData,
            diagnosticResults,
          }),
        });

        if (res.ok) {
          try {
            localStorage.removeItem('diagnostic_results');
          } catch (e) {}
          toast.success("Account created successfully!");
          router.push("/login");
        } else {
          const error = await res.text();
          toast.error(error || "Registration failed");
        }
      } else {
        const res = await signIn("credentials", {
          email: formData.email,
          password: formData.password,
          redirect: false,
        });

        if (res?.ok) {
          toast.success("Welcome back!");
          router.push("/dashboard");
          router.refresh();
        } else {
          toast.error("Invalid credentials");
        }
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/90 backdrop-blur-md">
      <div className="h-3 w-full bg-emerald-600" />
      <CardHeader className="pt-10 pb-6 text-center">
        <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
           <GraduationCap className="h-8 w-8 text-emerald-600" />
        </div>
        <CardTitle className="text-3xl font-black text-slate-800 uppercase tracking-tight">
          {type === "login" ? "Welcome Back" : "Start Journey"}
        </CardTitle>
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">
          {type === "login" ? "Enter the analytics vault" : "Initialize your performance profile"}
        </p>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-5 px-10">
          {type === "register" && (
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
                <Input
                  placeholder="John Doe"
                  className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus-visible:ring-emerald-500 transition-all font-bold"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
              <Input
                type="email"
                placeholder="you@example.com"
                className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus-visible:ring-emerald-500 transition-all font-bold"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Secure Password</Label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-focus-within:text-emerald-500 transition-colors" />
              <Input
                type="password"
                placeholder="••••••••"
                className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 focus-visible:ring-emerald-500 transition-all font-bold"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>
          {type === "register" && (
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Examination</Label>
              <div className="relative group">
                <Target className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 z-10" />
                <Select
                  value={formData.targetExam}
                  onValueChange={(val) => setFormData({ ...formData, targetExam: val })}
                >
                  <SelectTrigger className="pl-12 h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 font-bold">
                    <SelectValue placeholder="Select Exam" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-2 shadow-xl">
                    <SelectItem value="UPSC" className="font-bold">UPSC Civil Services</SelectItem>
                    <SelectItem value="SSC_CGL" className="font-bold">SSC CGL</SelectItem>
                    <SelectItem value="JEE" className="font-bold">JEE Mains/Advanced</SelectItem>
                    <SelectItem value="NEET" className="font-bold">NEET UG</SelectItem>
                    <SelectItem value="OTHER" className="font-bold">Other Competitive Exam</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          {formData.targetExam === "OTHER" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Input
                placeholder="Enter Exam Name"
                className="h-14 rounded-2xl border-2 border-slate-100 bg-slate-50/50 font-bold"
                value={formData.customExamName}
                onChange={(e) => setFormData({ ...formData, customExamName: e.target.value })}
                required
              />
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-6 px-10 pb-12 pt-6">
          <Button
            className="w-full h-16 rounded-[2rem] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg uppercase tracking-widest shadow-xl shadow-emerald-500/20 active:scale-[0.98] transition-all"
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" /> : (type === "login" ? "Launch Vault" : "Initialize Profile")}
          </Button>
          <p className="text-slate-400 font-bold text-xs">
            {type === "login" ? "New to the platform?" : "Already have a vault?"}{" "}
            <Link
              href={type === "login" ? "/register" : "/login"}
              className="text-emerald-600 hover:underline font-black"
            >
              {type === "login" ? "Create Account" : "Access Vault"}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
