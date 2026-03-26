"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Target, Trophy, ArrowRight } from "lucide-react";

const TARGET_EXAMS = [
  { value: "UPSC", label: "UPSC Civil Services" },
  { value: "SSC_CGL", label: "SSC CGL" },
  { value: "BANK_PO", label: "Banking (IBPS/SBI PO)" },
  { value: "CAT", label: "CAT / MBA" },
  { value: "OTHER", label: "Other Competitive Exam" },
];

export const AuthForm = ({ type }: { type: "login" | "register" }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [targetExam, setTargetExam] = useState("");
  const [customExamName, setCustomExamName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (type === "register") {
      try {
        const diagnosticResultsRaw = localStorage.getItem('diagnostic_results');
        const diagnosticResults = diagnosticResultsRaw ? JSON.parse(diagnosticResultsRaw) : null;

        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            name,
            password,
            targetExam,
            customExamName: targetExam === 'OTHER' ? customExamName : null,
            diagnosticResults
          }),
        });

        if (res.ok) {
          toast.success("Welcome to the Vault! Performance sync complete.");
          // Clear diagnostic results from localStorage after successful registration
          localStorage.removeItem('diagnostic_results');

          await signIn("credentials", {
            email,
            password,
            callbackUrl: "/tests",
          });
        } else {
          const data = await res.text();
          toast.error(data || "Something went wrong");
        }
      } catch (err) {
        toast.error("Failed to register");
      } finally {
        setIsLoading(false);
      }
    } else {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        toast.error("Invalid credentials");
      } else {
        toast.success("Logged in!");
        router.push("/tests");
        router.refresh();
      }
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
      <div className="bg-slate-950 p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 blur-3xl rounded-full -mr-16 -mt-16" />
        <div className="relative z-10">
          <CardTitle className="text-3xl font-black uppercase tracking-tight mb-2">
            {type === "login" ? "Welcome Back" : "Join The Elite"}
          </CardTitle>
          <CardDescription className="text-slate-400 font-bold">
            {type === "login"
              ? "Access your precision analytics and mock vault."
              : "Secure your 2026 rank with ML-driven prep."}
          </CardDescription>
        </div>
      </div>

      <form onSubmit={onSubmit} className="p-8 space-y-6">
        <CardContent className="p-0 space-y-5">
          {type === "register" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-slate-500">Aspirant Name</Label>
                <div className="relative">
                  <Input
                    id="name"
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all font-bold"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-slate-500">Target 2026 Exam</Label>
                <Select onValueChange={setTargetExam} required>
                  <SelectTrigger className="h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all font-bold">
                    <SelectValue placeholder="Select your goal" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-none shadow-2xl">
                    {TARGET_EXAMS.map((exam) => (
                      <SelectItem key={exam.value} value={exam.value} className="font-bold py-3 focus:bg-emerald-50">
                        {exam.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {targetExam === 'OTHER' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Label htmlFor="customExam" className="text-xs font-black uppercase tracking-widest text-slate-500">Exam Name</Label>
                  <Input
                    id="customExam"
                    placeholder="Enter exam name"
                    value={customExamName}
                    onChange={(e) => setCustomExamName(e.target.value)}
                    className="h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all font-bold"
                    required
                  />
                </div>
              )}
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-slate-500">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="rahul@aspirant.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all font-bold"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-500">Secure Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-14 rounded-2xl border-2 border-slate-100 focus:border-emerald-500 transition-all font-bold"
              required
            />
          </div>
        </CardContent>

        <CardFooter className="p-0 flex flex-col space-y-4">
          <Button
            type="submit"
            className="w-full h-16 bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-black rounded-2xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
            disabled={isLoading}
          >
            {isLoading ? "PROVISIONING..." : type === "login" ? "ENTER THE VAULT" : "SECURE MY RANK"}
            <ArrowRight className="ml-2" />
          </Button>

          <button
            type="button"
            onClick={() => router.push(type === "login" ? "/register" : "/login")}
            className="text-slate-400 font-black text-xs uppercase tracking-widest hover:text-emerald-600 transition-colors py-2"
          >
            {type === "login" ? "New Aspirant? Create Account" : "Already Enrolled? Login Here"}
          </button>
        </CardFooter>
      </form>
    </Card>
  );
};
