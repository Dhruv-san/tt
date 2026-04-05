"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Trophy,
  BookOpen,
  Zap,
  ChevronRight,
  ShieldCheck,
  FileText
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
    { href: "/tests", label: "Mock Tests", icon: Zap, testid: "mock-tests-link" },
    { href: "/pyqs", label: "PYQs", icon: FileText, testid: "pyqs-link" },
    { href: "/subjects", label: "Subjects", icon: BookOpen, testid: "subjects-link" },
    { href: "/leaderboard", label: "Rankings", icon: Trophy, testid: "rankings-link" },
  ];

  const toggleMenu = () => setIsMobileMenuOpen(prev => !prev);
  const closeMenu = () => setIsMobileMenuOpen(false);

  const isAdmin = session?.user && (session.user as any).role === "ADMIN";

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-[200] h-20 bg-white/70 backdrop-blur-xl border-b border-white/20">
        <div className="container mx-auto h-full flex items-center justify-between px-6 lg:px-12">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group relative z-[210]" onClick={closeMenu}>
            <div className="sv-logo-css" />
            <span className="text-2xl font-black text-slate-900 tracking-tighter uppercase">
              SCORE<span className="text-emerald-600">VAULT</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/50">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-testid={link.testid}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-emerald-600 hover:bg-white hover:shadow-sm transition-all duration-200"
              >
                <link.icon size={14} className="opacity-70" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Actions */}
          <div className="flex items-center gap-4 relative z-[210]">
            <div className="hidden sm:flex items-center gap-3">
              {isAdmin && (
                <Link href="/admin" className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 transition-all mr-2">
                  <ShieldCheck size={14} />
                  Admin Dashboard
                </Link>
              )}

              {!session ? (
                <>
                  <Link href="/login" className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-emerald-600 px-4 py-2 transition-colors">
                    Login
                  </Link>
                  <Button className="h-12 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest shadow-lg shadow-emerald-500/20 active:scale-[0.95] transition-all" asChild>
                    <Link href="/register">JOIN THE ELITE</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/dashboard" className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 transition-all">
                    <LayoutDashboard size={14} />
                    My Dashboard
                  </Link>
                  <button
                    onClick={() => signOut()}
                    className="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-rose-50 hover:text-rose-600 border border-slate-200 hover:border-rose-100 transition-all group"
                  >
                    <LogOut size={18} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              onClick={toggleMenu}
              className="lg:hidden w-12 h-12 flex items-center justify-center rounded-xl bg-slate-900 text-white shadow-xl shadow-slate-900/20 active:scale-95 transition-all outline-none"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar Navigation */}
      <div
        className={`fixed inset-0 z-[220] bg-slate-950/20 backdrop-blur-sm transition-opacity duration-500 ${
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={closeMenu}
      />

      <div
        className={`fixed top-0 right-0 bottom-0 z-[230] w-[85%] max-w-sm bg-white shadow-2xl transform transition-transform duration-500 cubic-bezier(0.4, 0, 0.2, 1) ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-full flex flex-col p-8 pt-24">
          <div className="space-y-4 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-8 px-4">Navigation Vault</p>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={closeMenu}
                className="flex items-center justify-between p-5 rounded-3xl bg-emerald-50 text-emerald-700 border border-emerald-100 group transition-all mb-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                    <ShieldCheck size={20} />
                  </div>
                  <span className="font-black uppercase text-sm tracking-widest">Admin Control</span>
                </div>
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-all" />
              </Link>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                data-testid={link.testid}
                className="flex items-center justify-between p-5 rounded-3xl bg-slate-50 hover:bg-emerald-50 group border border-transparent hover:border-emerald-100 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-400 group-hover:text-emerald-600 group-hover:scale-110 transition-all">
                    <link.icon size={20} />
                  </div>
                  <span className="font-black uppercase text-sm tracking-widest text-slate-700 group-hover:text-emerald-700">{link.label}</span>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </Link>
            ))}

            {session && (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className="flex items-center justify-between p-5 rounded-3xl bg-emerald-600 text-white shadow-xl shadow-emerald-600/20 active:scale-95 transition-all"
              >
                <div className="flex items-center gap-4">
                  <LayoutDashboard size={20} />
                  <span className="font-black uppercase text-sm tracking-widest">Dashboard</span>
                </div>
                <Zap size={18} className="fill-current" />
              </Link>
            )}
          </div>

          <div className="pt-8 border-t border-slate-100 space-y-4">
             {!session ? (
               <Button size="lg" className="w-full h-16 rounded-2xl bg-slate-900 font-black text-sm uppercase tracking-widest" asChild onClick={closeMenu}>
                 <Link href="/register">JOIN THE ELITE</Link>
               </Button>
             ) : (
               <Button
                variant="outline"
                size="lg"
                className="w-full h-16 rounded-2xl border-2 border-slate-100 font-black text-sm uppercase tracking-widest text-rose-600 hover:bg-rose-50 hover:border-rose-100"
                onClick={() => { signOut(); closeMenu(); }}
               >
                 <LogOut className="mr-3" size={18} /> SIGN OUT
               </Button>
             )}
             <p className="text-center text-[10px] font-black text-slate-300 uppercase tracking-widest">v2.0 Liquid Glass Engine</p>
          </div>
        </div>
      </div>
    </>
  );
};
