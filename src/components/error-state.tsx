"use client";

import { Database, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({ title, message }: { title?: string; message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-in fade-in zoom-in duration-500">
      <div className="w-20 h-20 rounded-[2rem] bg-rose-50 flex items-center justify-center text-rose-500 mb-6 shadow-2xl shadow-rose-200/50">
        <Database className="h-10 w-10" />
      </div>
      <h2 className="text-3xl font-black text-slate-800 mb-2 tracking-tight">
        {title || "Connection Error"}
      </h2>
      <p className="text-slate-500 font-medium max-w-sm mb-8">
        {message || "We are having trouble connecting to the database. Please check your connection and try again."}
      </p>
      <Button
        onClick={() => typeof window !== 'undefined' && window.location.reload()}
        variant="outline"
        className="rounded-xl font-bold px-8 h-12 border-2"
      >
        <RefreshCcw className="mr-2 h-4 w-4" /> Try Again
      </Button>
    </div>
  );
}
