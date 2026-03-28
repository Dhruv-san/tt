"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { DiagnosticQuiz } from "./diagnostic-quiz";
import { Brain } from "lucide-react";

export function DiagnosticModal() {
  const { data: session, status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (status === "loading") return;

    const hasSeenDiagnostic = localStorage.getItem("has_seen_diagnostic_pop");

    // Show only if:
    // 1. User is NOT logged in
    // 2. User has NOT seen this pop-up before in this session/browser
    if (!session && !hasSeenDiagnostic) {
      const timer = setTimeout(() => {
        setIsOpen(true);
        localStorage.setItem("has_seen_diagnostic_pop", "true");
      }, 5000); // 5 second delay to allow landing page to load

      return () => clearTimeout(timer);
    }
  }, [session, status]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="w-[95vw] max-w-[500px] p-0 border-none bg-transparent shadow-none overflow-hidden max-h-[90vh] overflow-y-auto">
        <DialogHeader className="hidden">
            <DialogTitle>Diagnostic Quiz</DialogTitle>
            <DialogDescription>Quick diagnostic trap test for new users</DialogDescription>
        </DialogHeader>
        <div className="relative">
            <DiagnosticQuiz />
        </div>
      </DialogContent>
    </Dialog>
  );
}
