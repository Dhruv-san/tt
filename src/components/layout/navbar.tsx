"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  LogOut,
  LayoutDashboard,
  Trophy,
  BookOpen,
  History,
  Tags,
  Menu,
  X,
  LogIn,
  UserPlus
} from "lucide-react";
import { useState, useEffect } from "react";

export const Navbar = () => {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: "/tests", label: "Tests", icon: BookOpen },
    { href: "/pyqs", label: "PYQs", icon: History },
    { href: "/leaderboard", label: "Rankings", icon: Trophy },
    { href: "/subjects", label: "Subjects", icon: Tags },
  ];

  return (
    <nav className="glass border-b border-slate-100 shadow-sm sticky top-0 z-[100]">
      <div className="container mx-auto flex h-20 items-center justify-between px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 relative z-[110]">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-2xl font-black text-slate-800 tracking-tighter">
            SCORE<span className="text-orange-500">VAULT</span>
          </span>
        </Link>

        <div className="hidden lg:flex items-center space-x-4">
          {session?.user && (session.user as any).role === "ADMIN" && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 hover:bg-primary/10 px-3 py-2 rounded-lg border border-primary/10 transition-all shadow-sm"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </Link>
          )}
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:text-primary bg-slate-50 hover:bg-white px-3 py-2 rounded-lg border border-transparent hover:border-slate-100 transition-all shadow-sm hover:shadow-md transition-colors"
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center space-x-2 relative z-[110]">
          {!session ? (
            <div className="hidden sm:flex items-center space-x-2">
              <Button variant="ghost" className="font-black text-[10px] uppercase tracking-widest rounded-xl px-4" asChild>
                <Link href="/login">
                  <LogIn className="h-4 w-4 mr-2" /> Login
                </Link>
              </Button>
              <Button className="font-black text-[10px] uppercase tracking-widest rounded-xl px-6" asChild>
                <Link href="/register">Join Free</Link>
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center space-x-2">
              <Button variant="ghost" className="font-black text-[10px] uppercase tracking-widest rounded-xl px-4" asChild>
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                </Link>
              </Button>
              <Button variant="outline" className="font-black text-[10px] uppercase tracking-widest rounded-xl px-4 border-slate-200" onClick={() => signOut()}>
                <LogOut className="h-4 w-4 mr-2" /> Logout
              </Button>
            </div>
          )}

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-[90] bg-white pt-24 px-6 pb-10 flex flex-col">
          <div className="flex flex-col space-y-4 flex-1 overflow-y-auto pb-10">
            {session?.user && (session.user as any).role === "ADMIN" && (
              <Link href="/admin" className="p-4 bg-primary/10 text-primary rounded-xl font-bold flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <LayoutDashboard className="h-5 w-5" /> ADMIN PANEL
              </Link>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Link href="/tests" className="p-4 bg-slate-50 rounded-xl text-slate-800 font-bold flex flex-col gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <BookOpen className="h-5 w-5 text-primary" /> TEST SERIES
              </Link>
              <Link href="/pyqs" className="p-4 bg-slate-50 rounded-xl text-slate-800 font-bold flex flex-col gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <History className="h-5 w-5 text-orange-500" /> PYQs
              </Link>
              <Link href="/leaderboard" className="p-4 bg-slate-50 rounded-xl text-slate-800 font-bold flex flex-col gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <Trophy className="h-5 w-5 text-yellow-500" /> RANKINGS
              </Link>
              <Link href="/subjects" className="p-4 bg-slate-50 rounded-xl text-slate-800 font-bold flex flex-col gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <Tags className="h-5 w-5 text-blue-500" /> SUBJECTS
              </Link>
            </div>

            {session ? (
              <Link href="/dashboard" className="p-4 bg-slate-100 rounded-xl text-slate-800 font-bold flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <LayoutDashboard className="h-5 w-5 text-primary" /> MY DASHBOARD
              </Link>
            ) : (
              <Link href="/register" className="p-4 bg-primary text-white rounded-xl font-bold flex items-center justify-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <UserPlus className="h-5 w-5" /> JOIN FREE
              </Link>
            )}

            {!session ? (
              <Link href="/login" className="p-4 border-2 border-slate-100 rounded-xl text-slate-800 font-bold flex items-center justify-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
                <LogIn className="h-5 w-5" /> LOGIN
              </Link>
            ) : (
              <button onClick={() => { signOut(); setIsMobileMenuOpen(false); }} className="p-4 bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2">
                <LogOut className="h-5 w-5" /> LOGOUT
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
