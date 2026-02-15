"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export const Navbar = () => {
  const { data: session } = useSession();

  return (
    <nav className="border-b bg-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold text-primary">
          TestPrep
        </Link>
        <div className="flex items-center space-x-4">
          <Link href="/tests" className="text-sm font-medium hover:text-primary">
            Tests
          </Link>
          <Link href="/leaderboard" className="text-sm font-medium hover:text-primary">
            Leaderboard
          </Link>
          {session?.user && (session.user as any).role === "ADMIN" && (
            <Link href="/admin" className="text-sm font-medium text-red-600 hover:text-red-700">
              Admin
            </Link>
          )}
          {session ? (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">{session.user?.name}</span>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="space-x-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
