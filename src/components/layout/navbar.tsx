"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import {
  Menu,
  X,
  GraduationCap,
  Trophy,
  BookOpen,
  Tags,
  LayoutDashboard,
  LogIn,
  LogOut,
  History,
  Flame,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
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

  const toggleMenu = () => setIsMobileMenuOpen(prev => !prev);
  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      <nav className="bg-white border-b-4 border-[#e5e5e5] sticky top-0 z-[100] w-full">
        <div className="container mx-auto flex h-20 items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 relative z-[110]" onClick={closeMenu}>
            <div className="w-10 h-10 rounded-xl bg-[#58cc02] border-b-4 border-[#46a302] flex items-center justify-center text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black text-[#4b4b4b] tracking-tighter">
              EXAM<span className="text-[#58cc02]">READY</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-[#afafaf] hover:text-[#58cc02] px-4 py-2 transition-colors"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4 relative z-[110]">
             {session?.user && (
               <div className="hidden md:flex items-center gap-4">
                  <div className="flex items-center gap-1 text-[#ffc800] font-black">
                    <Flame className="h-5 w-5 fill-current" />
                    {(session.user as any).currentStreak || 0}
                  </div>
                  <div className="flex items-center gap-1 text-[#1cb0f6] font-black">
                    <Star className="h-5 w-5 fill-current" />
                    {(session.user as any).level || 1}
                  </div>
               </div>
             )}

            <div className="hidden sm:flex items-center space-x-3">
              {!session ? (
                <>
                  <Button variant="ghost" className="font-black text-xs uppercase text-[#afafaf] hover:text-[#58cc02]" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button className="duo-button duo-button-primary font-black text-xs uppercase px-6" asChild>
                    <Link href="/register">Join Free</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" className="font-black text-xs uppercase text-[#afafaf] hover:text-[#58cc02]" asChild>
                    <Link href="/dashboard">Dashboard</Link>
                  </Button>
                  <Button variant="ghost" className="font-black text-xs uppercase text-[#ff4b4b]" onClick={() => signOut()}>
                    Logout
                  </Button>
                </>
              )}
            </div>

            <button onClick={toggleMenu} className="lg:hidden p-2 text-[#afafaf]">
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div className={`lg:hidden fixed inset-0 z-[150] bg-white flex flex-col transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="h-20 flex items-center justify-between px-6 border-b-4 border-[#e5e5e5]">
          <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
            <div className="w-10 h-10 rounded-xl bg-[#58cc02] border-b-4 border-[#46a302] flex items-center justify-center text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black text-[#4b4b4b]">EXAMREADY</span>
          </Link>
          <button onClick={closeMenu} className="p-2 text-[#afafaf]"><X /></button>
        </div>
        <div className="flex-1 p-6 space-y-4 overflow-y-auto">
          {navLinks.map(link => (
            <Link key={link.href} href={link.href} onClick={closeMenu} className="flex items-center gap-4 p-4 duo-card text-[#4b4b4b] font-black uppercase text-sm">
              <link.icon className="h-6 w-6 text-[#58cc02]" />
              {link.label}
            </Link>
          ))}
          {session ? (
             <Link href="/dashboard" onClick={closeMenu} className="flex items-center gap-4 p-4 duo-card text-[#4b4b4b] font-black uppercase text-sm">
               <LayoutDashboard className="h-6 w-6 text-[#1cb0f6]" />
               Dashboard
             </Link>
          ) : null}
          <div className="pt-8">
            {!session ? (
              <Button className="w-full duo-button duo-button-primary h-16 font-black text-lg" asChild onClick={closeMenu}>
                <Link href="/register">GET STARTED</Link>
              </Button>
            ) : (
              <Button className="w-full duo-button duo-button-secondary h-16 font-black text-lg bg-[#ff4b4b] border-[#d33131]" onClick={() => { signOut(); closeMenu(); }}>
                LOGOUT
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
