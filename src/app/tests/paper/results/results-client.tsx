"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Trophy,
  LayoutDashboard,
  RefreshCw,
  Target,
  ChevronRight,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

export default function ResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const score = parseFloat(searchParams.get("score") || "0");
  const total = parseFloat(searchParams.get("total") || "100");
  const correct = parseInt(searchParams.get("correct") || "0");
  const incorrect = parseInt(searchParams.get("incorrect") || "0");
  const topic = searchParams.get("topic") || "General";

  const percentage = useMemo(() => Math.round((score / total) * 100), [score, total]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-10">
      <div className="max-w-4xl w-full space-y-8">
        <Card className="rounded-[3rem] p-8 md:p-16 text-center shadow-2xl border-none bg-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-500" />

          <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto mb-8 shadow-inner">
            <Trophy size={48} />
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-slate-800 uppercase tracking-tight mb-2">
            Performance Analysis
          </h1>
          <p className="text-slate-400 font-bold uppercase text-xs tracking-[0.2em] mb-12">
            Detailed breakdown of your examination attempt
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
              <div className="text-4xl font-black text-primary mb-1">{score}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Score</div>
            </div>
            <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100">
              <div className="text-4xl font-black text-emerald-600 mb-1">{correct}</div>
              <div className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
            </div>
            <div className="p-8 bg-rose-50 rounded-[2.5rem] border border-rose-100">
              <div className="text-4xl font-black text-rose-600 mb-1">{incorrect}</div>
              <div className="text-[10px] font-black text-rose-600/60 uppercase tracking-widest">Incorrect</div>
            </div>
          </div>

          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-left relative overflow-hidden mb-12">
             <div className="absolute top-0 right-0 p-8 opacity-10 text-white">
                <Target size={120} />
             </div>
             <h3 className="text-white text-xl font-black uppercase tracking-tight mb-6 flex items-center gap-3">
                <Target className="text-primary" /> Intelligence Feedback
             </h3>

             {percentage < 50 ? (
               <div className="space-y-4">
                 <div className="flex items-start gap-4 bg-white/5 p-6 rounded-2xl border border-white/10">
                    <AlertTriangle className="text-rose-500 shrink-0 mt-1" />
                    <div>
                      <p className="text-white font-bold text-lg mb-2">Critical Improvement Required</p>
                      <p className="text-slate-400 text-sm leading-relaxed">Your accuracy in <b>{topic}</b> is currently below 50%. We recommend targeted conceptual practice before attempting another full-length mock.</p>
                    </div>
                 </div>
                 <Button
                   asChild
                   className="w-full h-14 rounded-xl font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20"
                 >
                   <Link href={`/tests/practice?topic=${encodeURIComponent(topic)}`}>
                     Take Improvement Test <ChevronRight className="ml-2 h-5 w-5" />
                   </Link>
                 </Button>
               </div>
             ) : (
               <div className="space-y-4">
                 <div className="flex items-start gap-4 bg-white/5 p-6 rounded-2xl border border-white/10">
                    <CheckCircle2 className="text-emerald-500 shrink-0 mt-1" />
                    <div>
                      <p className="text-white font-bold text-lg mb-2">Strong Performance!</p>
                      <p className="text-slate-400 text-sm leading-relaxed">You have a solid grip on <b>{topic}</b>. Keep practicing to maintain this consistency and aim for a 100% score.</p>
                    </div>
                 </div>
                 <Button
                   asChild
                   variant="outline"
                   className="w-full h-14 rounded-xl font-black uppercase tracking-widest border-white/20 text-white hover:bg-white/5"
                 >
                   <Link href={`/tests/practice?topic=${encodeURIComponent(topic)}`}>
                     Practice Advanced Level <ChevronRight className="ml-2 h-5 w-5" />
                   </Link>
                 </Button>
               </div>
             )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-50">
            <Button
              className="flex-1 h-16 rounded-2xl font-black text-sm uppercase tracking-widest bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all active:scale-[0.98]"
              onClick={() => router.back()}
            >
              <RefreshCw className="mr-2 h-5 w-5" /> Retake Test
            </Button>
            <Link href="/dashboard" className="flex-1">
              <Button
                variant="outline"
                className="w-full h-16 rounded-2xl font-black text-sm uppercase tracking-widest border-2 hover:bg-slate-50 transition-all active:scale-[0.98]"
              >
                <LayoutDashboard className="mr-2 h-5 w-5" /> Back to Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
