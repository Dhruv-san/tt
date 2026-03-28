"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { DiagnosticQuiz } from "./diagnostic-quiz";
import { X } from "lucide-react";

export function DiagnosticModal() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const hasSeen = localStorage.getItem("has_seen_diagnostic_pop");

    // Show only for non-authenticated users who haven't seen it
    if (!session && !hasSeen) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [session, mounted]);

  const closeDialog = () => {
    setIsOpen(false);
    localStorage.setItem("has_seen_diagnostic_pop", "true");
  };

  if (!mounted || !isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 pointer-events-auto"
      style={{ isolation: 'isolate' }}
    >
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-md"
        onClick={closeDialog}
      />
      <div className="relative w-full max-w-[500px] max-h-[90vh] overflow-y-auto bg-white rounded-[3rem] shadow-2xl animate-in fade-in zoom-in duration-500 overflow-hidden">
        <button
          onClick={closeDialog}
          className="absolute top-6 right-6 z-[1001] p-2 rounded-full bg-slate-100/50 text-slate-500 hover:bg-slate-200 transition-all"
        >
          <X size={20} />
        </button>
        <div className="relative">
          <DiagnosticQuiz />
        </div>
      </div>
    </div>
  );
}
