"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Sparkles, Rocket } from "lucide-react";

export const AuthForm = ({ type }: { type: "login" | "register" }) => {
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
          toast.success("Account created! Logging in...");
          await signIn("credentials", {
            email,
            password,
            callbackUrl: "/dashboard-selector",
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
        toast.error(res.error === "CredentialsSignin" ? "Invalid credentials" : res.error === "AuthServiceUnavailable" ? "Login is temporarily unavailable. Please try again in a moment." : res.error);
      } else {
        toast.success("Logged in!");
        router.push("/dashboard-selector");
        router.refresh();
      }
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setIsLoading(true);
    signIn("google", { callbackUrl: "/dashboard-selector" });
  };

  return (
    <Card className="w-[400px] border border-emerald-100/80 shadow-[0_20px_60px_-28px_rgba(5,150,105,0.4)] rounded-[2rem] overflow-hidden relative bg-white/95 backdrop-blur">
      {isLoading && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm transition-all animate-in fade-in duration-300">
          <div className="relative">
            <div className="animate-bounce">
              <Rocket className="h-12 w-12 text-emerald-600 fill-emerald-100" />
            </div>
            <div className="absolute -top-4 -right-4 animate-pulse">
               <Sparkles className="h-6 w-6 text-amber-400" />
            </div>
          </div>
          <p className="mt-4 font-black text-emerald-800 uppercase tracking-widest text-sm animate-pulse">
            Prepping your Vault...
          </p>
        </div>
      )}

      <CardHeader className="bg-gradient-to-br from-emerald-50 via-white to-emerald-100/60 border-b border-emerald-100 p-8">
        <CardTitle className="text-2xl font-black uppercase tracking-tight">{type === "login" ? "Welcome Back" : "Create Account"}</CardTitle>
        <CardDescription className="font-medium">
          {type === "login"
            ? "Enter your credentials or use Google to continue"
            : "Join the SCOREVAULT community today"}
        </CardDescription>
      </CardHeader>
      <div className="p-8 pb-4">
        <Button
          type="button"
          variant="outline"
          className="w-full h-12 rounded-xl font-bold border-2 border-emerald-100 bg-white hover:bg-emerald-50/70 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
          onClick={handleGoogleLogin}
          disabled={isLoading}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.16H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.84l3.66-2.75z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.16l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z"
            />
          </svg>
          Continue with Google
        </Button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-slate-100" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-slate-400 font-bold tracking-widest">Or email</span>
          </div>
        </div>
      </div>
      <form onSubmit={onSubmit}>
        <CardContent className="space-y-4 px-8">
          {type === "register" && (
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</Label>
              <Input
                id="name"
                placeholder="John Doe"
                className="h-11 rounded-xl border-emerald-100 bg-emerald-50/40 font-medium focus-visible:ring-emerald-500/30"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              className="h-11 rounded-xl border-emerald-100 bg-emerald-50/40 font-medium focus-visible:ring-emerald-500/30"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">Password</Label>
            <Input
              id="password"
              type="password"
              className="h-11 rounded-xl border-emerald-100 bg-emerald-50/40 font-medium focus-visible:ring-emerald-500/30"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={type === "login" ? "current-password" : "new-password"}
              required
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4 p-8">
          <Button type="submit" className="w-full h-12 rounded-xl font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200" disabled={isLoading}>
             {type === "login" ? "Sign In" : "Create Account"}
          </Button>
          <Button
            variant="ghost"
            type="button"
            className="text-xs font-bold text-slate-500 hover:text-primary transition-colors"
            onClick={() => router.push(type === "login" ? "/register" : "/login")}
          >
            {type === "login" ? "New here? Register now" : "Have an account? Log in"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
};
