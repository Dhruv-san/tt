"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardFooter, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Send, Clock, LayoutList,
  RotateCcw,
  Trophy,
  CheckCircle,
  XCircle,
  Home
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

  const formatTime = useMemo(() => {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }, [timeLeft]);

  return (
    <div className="flex items-center gap-2 bg-slate-50 px-3 md:px-4 py-2 rounded-full border border-slate-200 shadow-inner">
      <Clock className="h-4 w-4 md:h-5 md:w-5 text-primary" />
      <span className="font-mono text-lg md:text-xl font-black text-slate-700">
        {formatTime}
      </span>
    </div>
  );
};

export function PracticeInterface({ questions, topic }: { questions: any[], topic: string }) {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIdx];
  const timeLeftRef = useRef(15 * 60); // 15 mins for practice
  const answersRef = useRef(answers);

  const handleSelect = (idx: number) => {
    const newAnswers = { ...answers, [currentQuestion.id]: idx };
    setAnswers(newAnswers);
    answersRef.current = newAnswers;
  };

  const handleSubmit = useCallback(() => {
    setIsSubmitting(true);
    let correct = 0;
    let incorrect = 0;

    questions.forEach(q => {
      const userAns = answersRef.current[q.id];
      if (userAns !== undefined) {
        if (userAns === q.correctOption) correct++;
        else incorrect++;
      }
    });

    const timeUsed = (15 * 60) - timeLeftRef.current;

    setTimeout(() => {
      setResults({
        correctCount: correct,
        incorrectCount: incorrect,
        timeTaken: timeUsed
      });
      setIsSubmitting(false);
      toast.success("Practice session completed!");
    }, 1000);
  }, [questions]);

  if (results) {
    const accuracy = Math.round((results.correctCount / totalQuestions) * 100);
    return (
      <div className="min-h-screen gradient-bg py-12 px-4 flex items-center justify-center">
        <Card className="max-w-2xl w-full border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/90 backdrop-blur-md">
           <div className="h-4 w-full bg-emerald-500" />
           <CardHeader className="p-10 text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <Trophy className="h-10 w-10 text-emerald-600" />
              </div>
              <CardTitle className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Practice Result!</CardTitle>
              <p className="text-slate-500 font-bold mt-2 text-lg">Topic: {topic}</p>
           </CardHeader>
           <CardContent className="px-10 pb-10">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 text-center">
                   <CheckCircle className="h-6 w-6 text-emerald-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-emerald-700">{results.correctCount}</div>
                   <div className="text-[8px] font-black text-emerald-600/60 uppercase tracking-widest">Correct</div>
                </div>
                <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100 text-center">
                   <XCircle className="h-6 w-6 text-rose-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-rose-700">{results.incorrectCount}</div>
                   <div className="text-[8px] font-black text-rose-600/60 uppercase tracking-widest">Incorrect</div>
                </div>
                <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 text-center">
                   <Clock className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-blue-700 font-mono">{Math.floor(results.timeTaken / 60)}:{(results.timeTaken % 60).toString().padStart(2, "0")}</div>
                   <div className="text-[8px] font-black text-blue-600/60 uppercase tracking-widest">Time</div>
                </div>
                <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 text-center">
                   <Trophy className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-orange-700">{accuracy}%</div>
                   <div className="text-[8px] font-black text-orange-600/60 uppercase tracking-widest">Accuracy</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs h-14" onClick={() => { setResults(null); setCurrentIdx(0); setAnswers({}); }}>
                  <RotateCcw className="mr-2 h-4 w-4" /> Try 15 More
                </Button>
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs h-14" asChild>
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4" /> Dashboard
                  </Link>
                </Button>
              </div>
           </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-bg flex flex-col relative">
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b px-4 md:px-8 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden md:flex flex-col">
            <h1 className="text-lg md:text-xl font-black text-slate-800 tracking-tighter uppercase truncate max-w-[200px] md:max-w-none">
              {topic} Practice
            </h1>
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">
              Random Question Mode • {totalQuestions} Questions
            </p>
          </div>
        </div>

        <TimerDisplay
          initialTime={15 * 60}
          onTimeUp={handleSubmit}
          onTick={(t) => timeLeftRef.current = t}
        />

        <div className="hidden md:block">
          <Button
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-8 py-6 rounded-2xl shadow-xl shadow-emerald-100 transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "..." : <><Send className="h-4 w-4 mr-2" /> Final Submit</>}
          </Button>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-12 overflow-y-auto">
        <div className="max-w-4xl mx-auto space-y-8">
           <Card className="border-none shadow-2xl rounded-[2.5rem] md:rounded-[3rem] overflow-hidden bg-white/90 backdrop-blur-sm group transition-all duration-300">
              <div className="h-3 w-full bg-gradient-to-r from-emerald-400 to-emerald-600" />
              <CardHeader className="p-8 md:p-12 pb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                 <div className="flex flex-col gap-3">
                    <Badge variant="outline" className="w-fit font-black text-emerald-600 border-emerald-100 bg-emerald-50 px-3 py-1 uppercase tracking-widest text-[9px] rounded-full">
                       Question {currentIdx + 1} of {totalQuestions}
                    </Badge>
                 </div>
              </CardHeader>

              <CardContent className="p-8 md:p-12 pt-0">
                <div className="text-xl md:text-2xl font-bold text-slate-800 leading-relaxed mb-10 selection:bg-primary/20">
                  {currentQuestion.text}
                </div>

                {currentQuestion.diagramSvg && (
                  <div className="rounded-2xl border border-slate-100 shadow-lg p-6 bg-white flex items-center justify-center min-h-[150px] w-full my-8">
                    <div dangerouslySetInnerHTML={{ __html: currentQuestion.diagramSvg }} className="max-w-full [&_svg]:max-w-full [&_svg]:h-auto" />
                  </div>
                )}

                <RadioGroup
                  className="space-y-4"
                  value={answers[currentQuestion.id]?.toString() || ""}
                  onValueChange={(val) => handleSelect(parseInt(val))}
                >
                  {currentQuestion.options.map((option: string, i: number) => (
                    <div key={i}>
                      <RadioGroupItem value={i.toString()} id={`practice-q-${currentIdx}-${i}`} className="peer sr-only" />
                      <Label
                        htmlFor={`practice-q-${currentIdx}-${i}`}
                        className="flex items-center gap-4 p-5 md:p-6 rounded-2xl md:rounded-3xl border-2 border-slate-100 hover:border-primary/30 hover:bg-slate-50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 transition-all cursor-pointer group active:scale-[0.99] touch-manipulation"
                      >
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl border-2 border-slate-100 group-hover:border-primary/20 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary flex items-center justify-center font-black text-slate-400 peer-data-[state=checked]:text-white text-base md:text-lg transition-all shrink-0">
                          {String.fromCharCode(65 + i)}
                        </div>
                        <span className="text-slate-700 font-bold text-base md:text-lg">{option}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>

              <CardFooter className="p-6 md:p-12 bg-slate-50/50 border-t border-slate-100">
                 <div className="flex justify-between w-full">
                    <Button
                      variant="outline"
                      className="rounded-xl border-2 font-bold px-6 h-12"
                      onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentIdx === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" /> Back
                    </Button>
                    <div className="flex gap-3">
                       <Button
                        variant="secondary"
                        className="rounded-xl border-2 font-bold px-6 h-12"
                        onClick={() => setCurrentIdx(prev => Math.min(totalQuestions - 1, prev + 1))}
                        disabled={currentIdx === totalQuestions - 1}
                       >
                         Skip
                       </Button>
                       <Button
                        className="rounded-xl font-bold px-8 h-12 bg-primary text-white shadow-lg shadow-primary/20"
                        onClick={() => {
                          if (currentIdx < totalQuestions - 1) setCurrentIdx(prev => prev + 1);
                          else handleSubmit();
                        }}
                       >
                         {currentIdx === totalQuestions - 1 ? "Finish" : "Next Question"} <ChevronRight className="h-4 w-4 ml-2" />
                       </Button>
                    </div>
                 </div>
              </CardFooter>
           </Card>
        </div>
      </main>
    </div>
  );
}
