"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Trophy, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";

interface PostTestAuthModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (userId: string) => void;
  testTitle: string;
}

export const PostTestAuthModal = ({
  isOpen,
  onOpenChange,
  onSuccess,
  testTitle,
}: PostTestAuthModalProps) => {
  const [type, setType] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (type === "register") {
      try {
        const res = await fetch("/api/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, name, password }),
        });

        if (res.ok) {
          const loginRes = await signIn("credentials", {
            email,
            password,
            redirect: false,
          });

          if (loginRes?.ok) {
             // We need the userId. NextAuth session might not be immediate.
             // But our API/register doesn't return user object in this simple implementation usually.
             // Let's assume we can fetch session or just tell the parent to re-fetch session.
             // Actually, the most reliable way is to have the parent re-check session or
             // have the register API return the user.
             const sessionRes = await fetch("/api/auth/session");
             const session = await sessionRes.json();
             if (session?.user?.id) {
               toast.success("Account created! Saving your results...");
               onSuccess(session.user.id);
             } else {
               // Fallback if session is slow
               window.location.reload();
             }
          }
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
        setIsLoading(false);
      } else {
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        if (session?.user?.id) {
          toast.success("Welcome back! Saving your results...");
          onSuccess(session.user.id);
        } else {
          window.location.reload();
        }
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] p-0 overflow-hidden border-none shadow-2xl rounded-3xl">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 text-white relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Trophy size={120} />
          </div>
          <Trophy className="w-12 h-12 mb-4 bg-white/20 p-2 rounded-2xl" />
          <DialogTitle className="text-2xl md:text-3xl font-black mb-2 leading-tight">
            Test Completed!
          </DialogTitle>
          <DialogDescription className="text-emerald-50 font-medium text-base">
            You've finished <span className="font-bold underline"> {testTitle}</span>.
            Sign in now to see your detailed score, rank, and save your progress!
          </DialogDescription>
        </div>

        <div className="p-8 bg-white">
          <form onSubmit={onSubmit} className="space-y-5">
            {type === "register" && (
              <div className="space-y-2">
                <Label htmlFor="modal-name" className="text-slate-600 font-bold ml-1">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                  <Input
                    id="modal-name"
                    placeholder="Enter your name"
                    className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all font-medium"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="modal-email" className="text-slate-600 font-bold ml-1">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <Input
                  id="modal-email"
                  type="email"
                  placeholder="name@example.com"
                  className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="modal-password" className="text-slate-600 font-bold ml-1">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                <Input
                  id="modal-password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-10 h-12 rounded-xl border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/20 transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-lg rounded-2xl shadow-lg shadow-emerald-200 transition-all active:scale-[0.98] mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  {type === "login" ? "Login & See Results" : "Create Account & See Results"}
                  <ArrowRight className="h-5 w-5" />
                </span>
              )}
            </Button>

            <div className="text-center">
              <button
                type="button"
                className="text-slate-500 font-bold hover:text-emerald-600 transition-colors text-sm"
                onClick={() => setType(type === "login" ? "register" : "login")}
              >
                {type === "login"
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Log in"}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};
