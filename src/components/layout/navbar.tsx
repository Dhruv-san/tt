"use client";
import { useWhiteLabel } from "./white-label-provider";
import Image from "next/image";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Menu,
  X,
  BookOpen,
  GraduationCap,
  History,
  Trophy,
  Tags,
  LogIn,
  LogOut,
  Building2, LayoutDashboard,
  Sparkles, Users, UserCircle
} from "lucide-react";

export const Navbar = () => {
  const { data: session } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const role = (session?.user as any)?.role;
  const roles = (session?.user as any)?.roles || [];
  const whiteLabel = useWhiteLabel();

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent scroll when menu is open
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
    { href: "/updates", label: "Updates", icon: Sparkles },
  ];

  const toggleMenu = () => {
    setIsMobileMenuOpen(prev => !prev);
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <>
      <nav className="bg-slate-900/85 backdrop-blur-xl border-b border-slate-700/50 shadow-sm sticky top-0 z-[100] w-full">
        <div className="container mx-auto flex h-20 items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 relative z-[110]" onClick={closeMenu}>
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg overflow-hidden">
              {whiteLabel?.logoUrl ? (
                <Image src={whiteLabel.logoUrl} alt="Logo" width={24} height={24} className="w-6 h-6 object-contain" />
              ) : (
                <GraduationCap className="h-6 w-6" />
              )}
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tighter">
              {whiteLabel ? whiteLabel.displayName.toUpperCase() : <>SCORE<span className="text-emerald-600">VAULT</span></>}
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-4">
                        {roles.includes("institute_owner") && (
              <Link
                href="/admin/b2b"
                className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-lg border border-emerald-100 transition-all shadow-sm"
              >
                <Building2 className="h-4 w-4" />
                B2B Admin
              </Link>
            )}
            {roles.includes("admin") && (
              <Link
                href="/admin"
                className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary bg-primary/5 hover:bg-primary/10 px-3 py-2 rounded-lg border border-primary/10 transition-all shadow-sm"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin
              </Link>
            )}
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-slate-700 hover:text-emerald-700 bg-emerald-50/40 hover:bg-white px-3 py-2 rounded-lg border border-transparent hover:border-emerald-100 transition-all shadow-sm hover:shadow-md transition-colors"
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-2 relative z-[110]">
            {/* Auth Buttons - Desktop */}
            <div className="hidden sm:flex items-center space-x-2">
              {!session ? (
                <>
                  <Button variant="ghost" className="font-black text-xs uppercase tracking-widest rounded-xl px-4" asChild>
                    <Link href="/login">
                      <LogIn className="h-4 w-4 mr-2" /> Login
                    </Link>
                  </Button>
                  <Button className="font-black text-xs uppercase tracking-widest rounded-xl px-6" asChild>
                    <Link href="/register">Join Free</Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" className="font-black text-xs uppercase tracking-widest rounded-xl px-4" asChild>
                    <Link href="/dashboard-selector">
                      <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                    </Link>
                  </Button>
                  <Button variant="outline" className="font-black text-xs uppercase tracking-widest rounded-xl px-4 border-slate-200" onClick={() => signOut()}>
                    <LogOut className="h-4 w-4 mr-2" /> Logout
                  </Button>
                </>
              )}
            </div>

            {/* Mobile Toggle Button */}
            <button
              type="button"
              onClick={toggleMenu}
              data-testid="mobile-menu-toggle"
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95 transition-all outline-none touch-manipulation"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`lg:hidden fixed inset-0 z-[150] bg-white flex flex-col transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Mobile Menu Header (matching navbar height/alignment) */}
        <div className="h-20 flex items-center justify-between px-6 border-b shrink-0 bg-white">
          <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg overflow-hidden">
              {whiteLabel?.logoUrl ? (
                <Image src={whiteLabel.logoUrl} alt="Logo" width={24} height={24} className="w-6 h-6 object-contain" />
              ) : (
                <GraduationCap className="h-6 w-6" />
              )}
            </div>
            <span className="text-2xl font-black text-slate-800 tracking-tighter">
              {whiteLabel ? whiteLabel.displayName.toUpperCase() : <>SCORE<span className="text-emerald-600">VAULT</span></>}
            </span>
          </Link>
          <button
            type="button"
            onClick={closeMenu}
            className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 transition-all touch-manipulation"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Menu Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 touch-auto">
          {/* Mobile Auth (shown here if hidden in navbar) */}
          {!session && (
            <div className="grid grid-cols-2 gap-3 sm:hidden">
              <Button variant="outline" className="rounded-2xl h-12 font-bold touch-manipulation" asChild onClick={closeMenu}>
                <Link href="/login">Login</Link>
              </Button>
              <Button className="rounded-2xl h-12 font-bold touch-manipulation" asChild onClick={closeMenu}>
                <Link href="/register">Join</Link>
              </Button>
            </div>
          )}

          {/* Navigation & Admin Links */}
          <div className="grid grid-cols-1 gap-3">
            {roles.includes("institute_owner") && (
              <Link
                href="/admin/b2b"
                className="p-4 bg-emerald-50 hover:bg-emerald-100 rounded-2xl text-emerald-600 font-bold flex items-center justify-between transition-colors border border-emerald-100 touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">B2B Admin</span>
                </div>
                <Trophy className="h-4 w-4 text-emerald-300" />
              </Link>
            )}

            {roles.includes("admin") && (
              <Link
                href="/admin"
                className="p-4 bg-primary/5 hover:bg-primary/10 rounded-2xl text-primary font-bold flex items-center justify-between transition-colors border border-primary/10 touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <LayoutDashboard className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">Admin Panel</span>
                </div>
                <Trophy className="h-4 w-4 text-primary/30" />
              </Link>
            )
}
            {roles.includes("teacher") && (
              <Link
                href="/dashboard/teacher"
                className="p-4 bg-orange-50 hover:bg-orange-100 rounded-2xl text-orange-600 font-bold flex items-center justify-between transition-colors border border-orange-100 touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <Users className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">Teacher Portal</span>
                </div>
              </Link>
            )}

            {roles.includes("parent") && (
              <Link
                href="/dashboard/parent"
                className="p-4 bg-rose-50 hover:bg-rose-100 rounded-2xl text-rose-600 font-bold flex items-center justify-between transition-colors border border-rose-100 touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                    <UserCircle className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">Parent Portal</span>
                </div>
              </Link>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-700 font-bold flex items-center justify-between transition-colors border border-transparent hover:border-slate-200 group touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-primary group-hover:scale-110 transition-transform">
                    <link.icon className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">{link.label}</span>
                </div>
                <Trophy className="h-4 w-4 text-slate-300" />
              </Link>
            ))}

            {session && (
              <Link
                href="/dashboard-selector"
                className="p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-700 font-bold flex items-center justify-between transition-colors border border-transparent hover:border-slate-200 touch-manipulation"
                onClick={closeMenu}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-primary">
                    <LayoutDashboard className="h-5 w-5" />
                  </div>
                  <span className="tracking-widest uppercase text-sm">My Dashboard</span>
                </div>
                <Trophy className="h-4 w-4 text-slate-300" />
              </Link>
            )}
          </div>

          <div className="h-px bg-slate-100 my-4" />

          {/* Bottom Actions */}
          <div className="space-y-3">
            {!session ? (
              <Button size="lg" className="w-full h-16 rounded-[1.5rem] font-black text-lg shadow-xl shadow-primary/20 touch-manipulation" asChild onClick={closeMenu}>
                <Link href="/register">GET STARTED FOR FREE</Link>
              </Button>
            ) : (
              <Button
                variant="destructive"
                size="lg"
                className="w-full h-16 rounded-[1.5rem] font-black text-lg shadow-xl shadow-rose-100 touch-manipulation"
                onClick={() => { signOut(); closeMenu(); }}
              >
                <LogOut className="h-6 w-6 mr-3" /> SIGN OUT
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Menu Footer */}
        <div className="p-8 text-center bg-slate-50 border-t border-slate-100">
           <p className="text-xs font-black text-slate-400 uppercase tracking-[0.6em]">Premium Exam Vault</p>
           <p className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mt-2">© 2026 SCOREVAULT Hub</p>
        </div>
      </div>
    </>
  );
};
