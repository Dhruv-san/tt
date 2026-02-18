"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { GraduationCap, LogOut, LayoutDashboard, Trophy, BookOpen, History } from "lucide-react";

export const Navbar = () => {
  const { data: session } = useSession();

  return (
    <nav className="glass">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 text-2xl font-black text-primary tracking-tighter">
          <GraduationCap className="h-8 w-8" />
          <span>SCORE<span className="text-orange-500">VAULT</span></span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <Link href="/tests" className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
            <BookOpen className="h-4 w-4" />
            Tests
          </Link>
          <Link href="/pyqs" className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
            <History className="h-4 w-4" />
            PYQs
          </Link>
          <Link href="/leaderboard" className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
            <Trophy className="h-4 w-4" />
            Rankings
          </Link>
          {session?.user && (session.user as any).role === "ADMIN" && (
            <Link href="/admin" className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 transition-colors">
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {session ? (
            <div className="flex items-center space-x-4">
              <div className="flex flex-col items-end hidden sm:flex">
                <span className="text-sm font-bold leading-none">{session.user?.name}</span>
                <span className="text-[10px] font-medium text-muted-foreground uppercase">{(session.user as any).role}</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => signOut()} className="text-muted-foreground hover:text-destructive">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center space-x-2">
              <Button variant="ghost" className="font-semibold" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button className="font-semibold shadow-lg shadow-primary/20" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
