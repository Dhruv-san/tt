"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { GraduationCap, LogOut, LayoutDashboard, Trophy, BookOpen, History, Tags } from "lucide-react";

export const Navbar = () => {
  const { data: session } = useSession();

  return (
    <nav className="glass border-b border-slate-100 shadow-sm">
      <div className="container mx-auto flex h-20 items-center justify-between px-8">
        <Link href="/" className="flex items-center gap-2 group transition-all duration-300">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform duration-500">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-2xl font-black text-slate-800 tracking-tighter">
            SCORE<span className="text-orange-500">VAULT</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center space-x-10">
          <Link href="/tests" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
            <BookOpen className="h-4 w-4" />
            Tests
          </Link>
          <Link href="/pyqs" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
            <History className="h-4 w-4" />
            PYQs
          </Link>
          <Link href="/leaderboard" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
            <Trophy className="h-4 w-4" />
            Rankings
          </Link>
          <Link href="/subjects" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-primary transition-colors">
            <Tags className="h-4 w-4" />
            Subjects
          </Link>
          {session?.user && (session.user as any).role === "ADMIN" && (
            <Link href="/admin" className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-600 transition-colors">
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {session ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-primary hover:text-white transition-all duration-300"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden md:inline">Dashboard</span>
              </Link>
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-black text-slate-800 leading-none">{session.user?.name}</span>
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{(session.user as any).role} Account</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => signOut()}
                className="w-10 h-10 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 transition-all"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-primary hover:text-white transition-all duration-300 mr-2"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden md:inline">Dashboard</span>
              </Link>
              <Button variant="ghost" className="font-black text-[10px] uppercase tracking-widest rounded-xl px-6" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button className="font-black text-[10px] uppercase tracking-widest rounded-xl px-6 shadow-xl shadow-primary/20 active:scale-[0.98] transition-all" asChild>
                <Link href="/register">Join Free</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
