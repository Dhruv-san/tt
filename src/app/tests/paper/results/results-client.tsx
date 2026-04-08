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
  CheckCircle2,
  Zap,
  Info
} from "lucide-react";
import Link from "next/link";
import { useMemo, useEffect, useState } from "react";
import { analyzePerformance, generateFeedback, ImprovementFeedback } from "@/lib/improvement-engine";
import { Badge } from "@/components/ui/badge";

export default function ResultsClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [feedback, setFeedback] = useState<ImprovementFeedback[]>([]);

  const score = parseFloat(searchParams.get("score") || "0");
  const total = parseFloat(searchParams.get("total") || "100");
  const correct = parseInt(searchParams.get("correct") || "0");
  const incorrect = parseInt(searchParams.get("incorrect") || "0");

  useEffect(() => {
    const lastResultStr = localStorage.getItem("last_test_result");
    if (lastResultStr) {
      try {
        const lastResult = JSON.parse(lastResultStr);
        if (lastResult && lastResult.questionResults) {
          const { topicStats, typeStats } = analyzePerformance(lastResult.questionResults);
          const generatedFeedback = generateFeedback(topicStats, typeStats);
          // Sort to show weak areas first
          setFeedback(generatedFeedback.sort((a, b) => {
             if (a.status === "Weak" && b.status !== "Weak") return -1;
             if (a.status !== "Weak" && b.status === "Weak") return 1;
             return 0;
          }));
        }
      } catch (e) {
        console.error("Error parsing local results", e);
      }
    }
  }, []);

  const percentage = useMemo(() => Math.round((score / total) * 100), [score, total]);

  const clearResultsAndRetry = () => {
    localStorage.removeItem("last_test_result");
    router.back();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 md:py-20 px-4 md:px-10">
      <div className="max-w-5xl w-full space-y-10 md:space-y-12">
        <Card className="rounded-[2.5rem] md:rounded-[3rem] p-8 md:p-16 text-center shadow-2xl border-none bg-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-500" />

          <div className="w-20 h-20 md:w-24 md:h-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto mb-6 md:mb-8 shadow-inner">
            <Trophy size={40} className="md:w-12 md:h-12" />
          </div>

          <h1 className="text-3xl md:text-5xl font-black text-slate-800 uppercase tracking-tight mb-2">
            Test Performance
          </h1>
          <p className="text-slate-400 font-bold uppercase text-[9px] md:text-xs tracking-[0.2em] mb-10 md:mb-12">
            Detailed breakdown of your examination attempt
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-10 md:mb-12">
            <div className="p-6 md:p-8 bg-slate-50 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="text-3xl md:text-4xl font-black text-primary mb-1">{score}</div>
              <div className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Score</div>
            </div>
            <div className="p-6 md:p-8 bg-emerald-50 rounded-[2rem] md:rounded-[2.5rem] border border-emerald-100 shadow-sm">
              <div className="text-3xl md:text-4xl font-black text-emerald-600 mb-1">{correct}</div>
              <div className="text-[9px] md:text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
            </div>
            <div className="p-6 md:p-8 bg-rose-50 rounded-[2rem] md:rounded-[2.5rem] border border-rose-100 shadow-sm">
              <div className="text-3xl md:text-4xl font-black text-rose-600 mb-1">{incorrect}</div>
              <div className="text-[9px] md:text-[10px] font-black text-rose-600/60 uppercase tracking-widest">Incorrect</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 pt-8 border-t border-slate-100">
            <Button
              className="flex-1 h-14 md:h-16 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all active:scale-[0.98]"
              onClick={clearResultsAndRetry}
            >
              <RefreshCw className="mr-2 h-4 w-4 md:h-5 md:w-5" /> Retake Mock
            </Button>
            <Button
              asChild
              variant="outline"
              className="flex-1 h-14 md:h-16 rounded-xl md:rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest border-2 hover:bg-slate-50 transition-all active:scale-[0.98]"
            >
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4 md:h-5 md:w-5" /> Back to Dashboard
              </Link>
            </Button>
          </div>
        </Card>

        {/* Dynamic Feedback Cards */}
        <div className="space-y-6">
           <div className="flex items-center gap-3 px-6">
              <Target className="text-primary h-5 w-5" />
              <h2 className="text-lg md:text-xl font-black text-slate-800 uppercase tracking-tight">Intelligence Feedback</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {feedback.length > 0 ? feedback.map((item, idx) => (
               <Card key={idx} className="rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 border-none shadow-xl bg-white flex flex-col relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-20 h-20 md:w-24 md:h-24 -mr-6 md:-mr-8 -mt-6 md:-mt-8 opacity-5 transition-transform group-hover:scale-110 ${item.status === 'Weak' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {item.status === 'Weak' ? <AlertTriangle size={100} /> : <CheckCircle2 size={100} />}
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <Badge className={`rounded-full px-4 py-1.5 font-black text-[9px] md:text-[10px] uppercase tracking-widest border-none ${
                      item.status === 'Weak' ? 'bg-rose-50 text-rose-600' :
                      item.status === 'Moderate' ? 'bg-amber-50 text-amber-600' :
                      'bg-emerald-50 text-emerald-600'
                    }`}>
                      {item.status} AREA
                    </Badge>
                  </div>

                  <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight mb-2 uppercase truncate">
                    {item.subject}
                    {item.tag && <span className="text-slate-400 block text-[10px] md:text-xs mt-1 lowercase font-bold italic tracking-normal truncate">Sub-topic: {item.tag}</span>}
                  </h3>

                  <div className="text-slate-500 text-xs md:text-sm font-medium leading-relaxed mb-8 flex-1 line-clamp-3">
                    {item.feedback}
                  </div>

                  <div className="space-y-3 mb-8 md:mb-10">
                    {item.actions.slice(0, 2).map((action, aIdx) => (
                      <div key={aIdx} className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                         <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                            <Zap size={10} className="text-primary" />
                         </div>
                         <span className="text-[10px] md:text-xs font-bold text-slate-600 leading-tight">{action}</span>
                      </div>
                    ))}
                  </div>

                  <Button
                    asChild
                    className={`w-full h-12 md:h-14 rounded-xl font-black uppercase tracking-widest text-[9px] md:text-[10px] text-white shadow-xl transition-all active:scale-[0.98] ${
                      item.status === 'Weak' ? 'bg-primary hover:bg-primary/90 shadow-primary/20' : 'bg-slate-900 hover:bg-slate-800 shadow-slate-900/20'
                    }`}
                  >
                    <Link href={`/tests/practice?topic=${encodeURIComponent(item.subject)}${item.tag ? '&tag=' + encodeURIComponent(item.tag) : ''}`}>
                      Practice Now <ChevronRight className="ml-2 h-4 w-4 md:h-5 md:w-5" />
                    </Link>
                  </Button>
               </Card>
             )) : (
               <div className="md:col-span-2 p-10 md:p-12 bg-white rounded-[2.5rem] md:rounded-[3rem] text-center border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Info className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-bold uppercase text-[9px] md:text-[10px] tracking-widest">No detailed metadata available for this test session</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
