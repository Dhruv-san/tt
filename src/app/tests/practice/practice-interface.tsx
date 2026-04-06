"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardFooter, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Send, Clock,
  RotateCcw,
  Trophy,
  CheckCircle,
  XCircle,
  Home,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";

const TimerDisplay = ({ initialTime, onTimeUp, onTick }: { initialTime: number, onTimeUp: () => void, onTick: (time: number) => void }) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const next = prev - 1;
        onTick(next);
        if (next <= 0) {
          clearInterval(timer);
          onTimeUp();
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onTimeUp, onTick]);

  return (
    <div className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl border border-slate-200">
      <Clock className="h-4 w-4 text-slate-500" />
      <span className="font-mono font-black text-slate-700">
        {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, "0")}
      </span>
    </div>
  );
};

export function PracticeInterface({ questions = [], topic = "Subject Practice", tag = "" }: { questions: any[], topic: string, tag?: string }) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<{ correctCount: number, incorrectCount: number, timeTaken: number } | null>(null);
  const timeLeftRef = useRef(15 * 60);
  const totalQuestions = questions?.length || 0;

  const activeQuestion = questions?.[currentIdx];

  const handleSelect = (optionIdx: number) => {
    if (!activeQuestion?.id) return;
    setAnswers(prev => ({ ...prev, [activeQuestion.id]: optionIdx }));
  };

  const handleSubmit = useCallback(() => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    const timeUsed = 15 * 60 - timeLeftRef.current;

    if (!questions || questions.length === 0) {
       setIsSubmitting(false);
       return;
    }

    let correct = 0;
    let incorrect = 0;
    questions.forEach(q => {
      if (q?.id && answers?.[q.id] !== undefined) {
        if (answers[q.id] === q.correctOption) correct++;
        else incorrect++;
      }
    });

    setResults({
      correctCount: correct,
      incorrectCount: incorrect,
      timeTaken: timeUsed
    });
    setIsSubmitting(false);
    toast.success("Analysis complete!");
  }, [questions, answers, isSubmitting]);

  const handleReload = () => {
    if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center p-6 text-center">
        <Card className="max-w-md w-full border-none shadow-2xl rounded-[3rem] p-12 bg-white/95">
           <Trophy className="h-16 w-16 text-slate-200 mx-auto mb-6" />
           <h2 className="text-2xl font-black text-slate-800 mb-4">VAULT IS EMPTY</h2>
           <p className="text-slate-500 mb-8 italic">We could not retrieve challenges for this topic.</p>
           <Button className="w-full h-14 bg-emerald-600 rounded-2xl font-black uppercase text-[10px]" asChild>
             <Link href="/subjects">EXPLORE SUBJECTS</Link>
           </Button>
        </Card>
      </div>
    );
  }

  if (results) {
    const accuracy = totalQuestions > 0 ? Math.round((results.correctCount / totalQuestions) * 100) : 0;

    return (
      <div className="min-h-screen gradient-bg py-12 px-4 md:px-8 flex items-center justify-center">
        <Card className="max-w-2xl w-full border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/95 backdrop-blur-md">
           <div className="h-4 w-full bg-emerald-500" />
           <div className="p-10 text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                <Trophy className="h-10 w-10 text-emerald-600" />
              </div>
              <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Practice Results</h2>
              <p className="text-slate-500 font-bold mt-2 text-[10px] uppercase tracking-[0.2em] italic">
                 Topic: {topic} {tag ? `| Subtopic: ${tag}` : ""}
              </p>
           </div>
           <div className="px-10 pb-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 text-center">
                <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100">
                   <CheckCircle className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-emerald-700">{results.correctCount}</div>
                   <div className="text-[8px] font-black text-emerald-600/60 uppercase">Correct</div>
                </div>
                <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100">
                   <XCircle className="h-6 w-6 text-rose-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-rose-700">{results.incorrectCount}</div>
                   <div className="text-[8px] font-black text-rose-600/60 uppercase">Incorrect</div>
                </div>
                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                   <Clock className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-blue-700">{Math.floor(results.timeTaken / 60)}:{(results.timeTaken % 60).toString().padStart(2, "0")}</div>
                   <div className="text-[8px] font-black text-blue-600/60 uppercase">Time</div>
                </div>
                <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100">
                   <Trophy className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-orange-700">{accuracy}%</div>
                   <div className="text-[8px] font-black text-orange-600/60 uppercase">Accuracy</div>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100">
                <Button
                  className="w-full h-16 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-emerald-100"
                  onClick={handleReload}
                >
                   Retry these {tag || topic} questions <RotateCcw className="ml-2 h-4 w-4" />
                </Button>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] border-2 border-slate-100" asChild>
                    <Link href="/subjects">Explore Subjects</Link>
                  </Button>
                  <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] border-2 border-slate-100" asChild>
                    <Link href="/dashboard">Back to Dashboard</Link>
                  </Button>
                </div>
              </div>
           </div>
        </Card>
      </div>
    );
  }

  if (!activeQuestion) return null;

  return (
    <div className="min-h-screen gradient-bg flex flex-col relative overflow-hidden">
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-lg border-b px-6 py-5 flex items-center justify-between shadow-sm">
        <div className="flex flex-col">
           <h1 className="text-xl font-black text-slate-800 uppercase tracking-tighter truncate max-w-[200px] md:max-w-md">
              {topic}
           </h1>
           {tag && (
             <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest leading-none mt-1 italic">
                Subtopic: {tag}
             </span>
           )}
        </div>
        <TimerDisplay
          initialTime={15 * 60}
          onTimeUp={handleSubmit}
          onTick={(t) => timeLeftRef.current = t}
        />
        <Button
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 h-12 rounded-xl shadow-xl shadow-emerald-100 transition-all active:scale-[0.98] uppercase tracking-widest text-[10px]"
          onClick={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting ? "..." : "FINISH"}
        </Button>
      </header>

      <main className="flex-1 p-4 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
           <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/95 backdrop-blur-sm group relative">
              <div className="h-4 w-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600" />

              <div className="p-10 md:p-16 pb-8">
                 <div className="flex items-center gap-3 mb-8">
                    <div className="px-5 py-2 rounded-full bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest shadow-lg">
                       CHALLENGE {currentIdx + 1} / {totalQuestions}
                    </div>
                    {activeQuestion?.tagSerialNumber && activeQuestion.tagSerialNumber !== tag && (
                       <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 font-black text-[8px] border-none px-3 py-1 rounded-full uppercase">
                          {activeQuestion.tagSerialNumber}
                       </Badge>
                    )}
                 </div>
                 <div className="text-2xl md:text-3xl font-black text-slate-800 leading-tight mb-4">
                    {activeQuestion?.text}
                 </div>
              </div>

              <div className="px-10 md:p-16 pt-0 pb-10">
                {activeQuestion?.diagramSvg && (
                  <div className="rounded-[2.5rem] border-2 border-slate-50 shadow-inner p-10 bg-slate-50/50 flex items-center justify-center min-h-[200px] w-full my-12 overflow-hidden">
                    <div dangerouslySetInnerHTML={{ __html: activeQuestion.diagramSvg }} className="max-w-full [&_svg]:max-w-full [&_svg]:h-auto [&_svg]:mx-auto" />
                  </div>
                )}

                <RadioGroup
                  className="grid grid-cols-1 gap-5"
                  value={answers?.[activeQuestion?.id]?.toString() || ""}
                  onValueChange={(val) => handleSelect(parseInt(val))}
                >
                  {activeQuestion?.options?.map((option: string, i: number) => (
                    <div key={i}>
                      <RadioGroupItem value={i.toString()} id={`practice-q-${currentIdx}-${i}`} className="peer sr-only" />
                      <Label
                        htmlFor={`practice-q-${currentIdx}-${i}`}
                        className="flex items-center gap-6 p-6 md:p-8 rounded-[2rem] border-2 border-slate-100 hover:border-emerald-200 hover:bg-emerald-50/30 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-50/80 transition-all cursor-pointer active:scale-[0.99] touch-manipulation group"
                      >
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl border-2 border-slate-200 group-hover:border-emerald-300 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-600 flex items-center justify-center font-black text-slate-400 peer-data-[state=checked]:text-white text-xl md:text-2xl transition-all shrink-0">
                          {String.fromCharCode(65 + i)}
                        </div>
                        <span className="text-slate-700 font-bold text-lg md:text-xl leading-snug">{option}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="p-10 md:p-16 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row justify-between w-full gap-6">
                <Button
                  variant="outline"
                  className="rounded-2xl border-2 font-black px-8 h-16 uppercase tracking-widest text-[10px] border-slate-200 hover:bg-white"
                  onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                  disabled={currentIdx === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" /> Back
                </Button>
                <div className="flex gap-4">
                   <Button
                    variant="ghost"
                    className="rounded-2xl font-black px-8 h-16 uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-600"
                    onClick={() => {
                       if (currentIdx < totalQuestions - 1) setCurrentIdx(prev => prev + 1);
                       else handleSubmit();
                    }}
                   >
                     Skip
                   </Button>
                   <Button
                    className="rounded-2xl font-black px-12 h-16 bg-emerald-600 text-white shadow-2xl shadow-emerald-100 uppercase tracking-widest text-[10px] hover:bg-emerald-700"
                    onClick={() => {
                      if (currentIdx < totalQuestions - 1) setCurrentIdx(prev => prev + 1);
                      else handleSubmit();
                    }}
                   >
                     {currentIdx === totalQuestions - 1 ? "FINISH" : "NEXT"} <ChevronRight className="h-4 w-4 ml-2" />
                   </Button>
                </div>
              </div>
           </Card>
        </div>
      </main>

      <div className="md:hidden sticky bottom-0 w-full p-4 bg-white/90 backdrop-blur-md border-t border-slate-100">
         <Button
           className="w-full bg-emerald-600 text-white font-black h-16 rounded-2xl uppercase tracking-widest text-[10px]"
           onClick={handleSubmit}
           disabled={isSubmitting}
         >
           FINISH ANALYSIS
         </Button>
      </div>
    </div>
  );
}
