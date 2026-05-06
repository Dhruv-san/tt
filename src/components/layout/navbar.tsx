"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  BookOpen,
  History,
  Trophy,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Tags,
  Sparkles,
  Building2,
  Settings
} from "lucide-react";
import { useState, useEffect } from "react";
import { useWhiteLabel } from "./white-label-provider";
import Image from "next/image";

export const Navbar = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const whiteLabel = useWhiteLabel();

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { href: "/tests", label: "Tests", icon: BookOpen, id: "mock-tests-link" },
    { href: "/pyqs", label: "PYQs", icon: History, id: "pyqs-link" },
    { href: "/leaderboard", label: "Rankings", icon: Trophy, id: "rankings-link" },
    { href: "/subjects", label: "Subjects", icon: Tags, id: "subjects-link" },
    { href: "/updates", label: "Updates", icon: Sparkles, id: "updates-link" },
  ];

  const role = (session?.user as any)?.role;

  return (
    <>
      <nav className="bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm sticky top-0 z-[200] w-full">
        <div className="container mx-auto flex h-20 items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 relative z-[210]">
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

          <div className="hidden lg:flex items-center space-x-4">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-testid={link.id}
                  className={`flex items-center gap-1.5 text-xs font-black uppercase tracking-widest ${
                    pathname === link.href
                      ? "text-primary bg-primary/5 border-primary/10 shadow-inner"
                      : "text-slate-600 hover:text-primary bg-slate-50 hover:bg-white"
                  } px-3 py-2 rounded-lg border border-transparent hover:border-slate-100 transition-all shadow-sm hover:shadow-md transition-colors`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 relative z-[210]">
            {session ? (
              <div className="flex items-center gap-3">
                <Button asChild variant="ghost" className="hidden sm:flex rounded-xl font-bold hover:bg-slate-100">
                  <Link href="/dashboard">
                    <LayoutDashboard className="h-4 w-4 mr-2 text-primary" /> Dashboard
                  </Link>
                </Button>

                {role === 'INSTITUTE_OWNER' && (
                  <Button asChild variant="outline" className="hidden sm:flex rounded-xl font-bold border-2 border-emerald-100 text-emerald-600 hover:bg-emerald-50">
                    <Link href="/admin/b2b">
                      <Building2 className="h-4 w-4 mr-2" /> B2B Admin
                    </Link>
                  </Button>
                )}

                {role === 'ADMIN' && (
                  <Button asChild variant="outline" className="hidden sm:flex rounded-xl font-bold border-2 border-slate-100">
                    <Link href="/admin">
                      <Settings className="h-4 w-4 mr-2" /> Admin
                    </Link>
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50"
                >
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Button asChild variant="ghost" className="font-black text-xs uppercase tracking-widest rounded-xl px-4">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild className="font-black text-xs uppercase tracking-widest rounded-xl px-6">
                  <Link href="/register">Join Free</Link>
                </Button>
              </div>
            )}

            <button
              type="button"
              data-testid="mobile-menu-toggle"
              className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95 transition-all outline-none touch-manipulation"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[250] lg:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Sidebar - Outside <nav> with higher Z-index */}
      <div
        className={`lg:hidden fixed inset-y-0 right-0 w-[85%] max-w-[400px] z-[300] bg-white flex flex-col transform transition-transform duration-300 ease-in-out shadow-2xl ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-20 flex items-center justify-between px-6 border-b shrink-0 bg-white">
           <Link href="/" className="flex items-center gap-2" onClick={() => setIsMobileMenuOpen(false)}>
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                <GraduationCap className="h-6 w-6" />
              </div>
              <span className="text-2xl font-black text-slate-800 tracking-tighter">SCORE<span className="text-emerald-600">VAULT</span></span>
           </Link>
           <button
             type="button"
             className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 transition-all touch-manipulation"
             onClick={() => setIsMobileMenuOpen(false)}
           >
             <X className="h-6 w-6" />
           </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 touch-pan-y bg-white">
          {!session && (
            <div className="grid grid-cols-2 gap-3 mb-2">
              <Button asChild variant="outline" className="rounded-2xl h-12 font-bold touch-manipulation">
                <Link href="/login" onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
              </Button>
              <Button asChild className="rounded-2xl h-12 font-bold touch-manipulation">
                <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>Join</Link>
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl text-slate-700 font-bold flex items-center justify-between transition-colors border border-transparent hover:border-slate-200 group touch-manipulation"
                >
                  <div className="flex items-center gap-4">
                     <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-primary group-hover:scale-110 transition-transform">
                        <Icon className="h-5 w-5" />
                     </div>
                     <span className="tracking-widest uppercase text-sm">{link.label}</span>
                  </div>
                  <Trophy className="h-4 w-4 text-slate-300" />
                </Link>
              );
            })}

            {session && (
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-4 bg-primary/5 hover:bg-primary/10 rounded-2xl text-primary font-bold flex items-center justify-between transition-colors border border-primary/10 touch-manipulation"
              >
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                      <LayoutDashboard className="h-5 w-5" />
                   </div>
                   <span className="tracking-widest uppercase text-sm">Dashboard</span>
                </div>
              </Link>
            )}
          </div>

          <div className="pt-4">
             <Button asChild size="lg" className="w-full h-16 rounded-[1.5rem] font-black text-lg shadow-xl shadow-primary/20 touch-manipulation">
                <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>GET STARTED FOR FREE</Link>
             </Button>
          </div>
        </div>

        <div className="p-8 text-center bg-slate-50 border-t border-slate-100 shrink-0">
           <p className="text-xs font-black text-slate-400 uppercase tracking-[0.6em]">Premium Exam Vault</p>
           <p className="text-xs font-black text-slate-300 uppercase tracking-[0.2em] mt-2">© 2026 SCOREVAULT Hub</p>
        </div>
      </div>
    </>
  );
};
