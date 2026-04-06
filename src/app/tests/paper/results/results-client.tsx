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
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-12 md:py-20 px-4 md:px-10">
      <div className="max-w-5xl w-full space-y-12">
        <Card className="rounded-[3rem] p-8 md:p-16 text-center shadow-2xl border-none bg-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-500" />

          <div className="w-24 h-24 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto mb-8 shadow-inner">
            <Trophy size={48} />
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-slate-800 uppercase tracking-tight mb-2">
            Test Performance
          </h1>
          <p className="text-slate-400 font-bold uppercase text-xs tracking-[0.2em] mb-12">
            Detailed breakdown of your examination attempt
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <div className="text-4xl font-black text-primary mb-1">{score}</div>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Score</div>
            </div>
            <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 shadow-sm">
              <div className="text-4xl font-black text-emerald-600 mb-1">{correct}</div>
              <div className="text-[10px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
            </div>
            <div className="p-8 bg-rose-50 rounded-[2.5rem] border border-rose-100 shadow-sm">
              <div className="text-4xl font-black text-rose-600 mb-1">{incorrect}</div>
              <div className="text-[10px] font-black text-rose-600/60 uppercase tracking-widest">Incorrect</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-100">
            <Button
              className="flex-1 h-16 rounded-2xl font-black text-sm uppercase tracking-widest bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all active:scale-[0.98]"
              onClick={clearResultsAndRetry}
            >
              <RefreshCw className="mr-2 h-5 w-5" /> Retake Mock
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

        {/* Dynamic Feedback Cards */}
        <div className="space-y-6">
           <div className="flex items-center gap-3 px-6">
              <Target className="text-primary" />
              <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Intelligence Feedback</h2>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {feedback.length > 0 ? feedback.map((item, idx) => (
               <Card key={idx} className="rounded-[2.5rem] p-8 md:p-10 border-none shadow-xl bg-white flex flex-col relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 opacity-5 transition-transform group-hover:scale-110 ${item.status === 'Weak' ? 'text-rose-500' : 'text-emerald-500'}`}>
                    {item.status === 'Weak' ? <AlertTriangle size={120} /> : <CheckCircle2 size={120} />}
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <Badge className={`rounded-full px-4 py-1.5 font-black text-[10px] uppercase tracking-widest border-none ${
                      item.status === 'Weak' ? 'bg-rose-50 text-rose-600' :
                      item.status === 'Moderate' ? 'bg-amber-50 text-amber-600' :
                      'bg-emerald-50 text-emerald-600'
                    }`}>
                      {item.status} AREA
                    </Badge>
                  </div>

                  <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-2 uppercase">
                    {item.subject}
                    {item.tag && <span className="text-slate-400 block text-xs mt-1 lowercase font-bold italic tracking-normal">Sub-topic: {item.tag}</span>}
                  </h3>

                  <p className="text-slate-500 text-sm font-medium leading-relaxed mb-8 flex-1">
                    {item.feedback}
                  </p>

                  <div className="space-y-3 mb-10">
                    {item.actions.map((action, aIdx) => (
                      <div key={aIdx} className="flex items-start gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                         <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                            <Zap size={10} className="text-primary" />
                         </div>
                         <span className="text-xs font-bold text-slate-600 leading-tight">{action}</span>
                      </div>
                    ))}
                  </div>

                  <Button
                    asChild
                    className={`w-full h-14 rounded-xl font-black uppercase tracking-widest text-white shadow-xl transition-all active:scale-[0.98] ${
                      item.status === 'Weak' ? 'bg-primary hover:bg-primary/90 shadow-primary/20' : 'bg-slate-900 hover:bg-slate-800 shadow-slate-900/20'
                    }`}
                  >
                    <Link href={`/tests/practice?topic=${encodeURIComponent(item.subject)}${item.tag ? '&tag=' + encodeURIComponent(item.tag) : ''}`}>
                      Practice Now <ChevronRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
               </Card>
             )) : (
               <div className="md:col-span-2 p-12 bg-white rounded-[3rem] text-center border-2 border-dashed border-slate-200">
                  <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Info className="text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">No detailed metadata available for this test session</p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
}
