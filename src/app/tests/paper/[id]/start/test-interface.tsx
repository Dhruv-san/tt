"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Timer,
  Send,
  X,
  LayoutGrid,
  Flag,
  Brain
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { submitAttempt } from "@/lib/actions/test-actions";
import Image from "next/image";

// Simple SVG Renderer
const DiagramRenderer = ({ svg }: { svg: string }) => {
  return (
    <div
      className="bg-white p-4 rounded-xl border-2 border-[#e5e5e5] flex justify-center overflow-auto max-h-[400px]"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

const PaletteButton = ({ idx, status, current, onClick }: any) => {
  const getColors = () => {
    if (current) return "bg-white border-[#1cb0f6] text-[#1cb0f6] ring-4 ring-[#1cb0f6]/20";
    if (status === "answered") return "bg-[#58cc02] border-[#46a302] text-white";
    if (status === "review") return "bg-[#ffc800] border-[#e5a400] text-white";
    return "bg-white border-[#e5e5e5] text-[#afafaf]";
  };

  return (
    <button
      onClick={() => onClick(idx)}
      className={`w-full aspect-square flex items-center justify-center font-black rounded-xl border-b-4 transition-all active:scale-95 ${getColors()}`}
    >
      {idx + 1}
    </button>
  );
};

export default function TestInterface({ test, userId }: { test: any, userId: string }) {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(test.duration * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const currentQuestion = test.questions[currentIdx];

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const durationUsed = (test.duration * 60) - timeLeft;
      await submitAttempt(test.id, userId, answers, durationUsed);
      toast.success("Test submitted successfully!");
      router.push("/tests/paper/results");
    } catch (err) {
      toast.error("Submission failed. Please try again.");
      setIsSubmitting(false);
    }
  }, [test.id, userId, answers, timeLeft, test.duration, router, isSubmitting]);

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, handleSubmit]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  const handleAnswer = (optionIdx: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const toggleReview = () => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const getQuestionStatus = (id: string) => {
    if (markedForReview.has(id)) return "review";
    if (answers[id] !== undefined) return "answered";
    return "unvisited";
  };

  const progressValue = ((Object.keys(answers).length) / test.questions.length) * 100;

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">

      {/* DUO TOP BAR */}
      <header className="h-20 border-b-4 border-[#e5e5e5] px-6 flex items-center justify-between bg-white sticky top-0 z-[100]">
        <div className="flex items-center gap-6 w-full max-w-4xl">
           <Button variant="ghost" onClick={() => router.back()} className="text-[#afafaf] p-2 hover:bg-[#f7f7f7]">
             <X className="h-8 w-8" />
           </Button>
           <div className="flex-1 bg-[#e5e5e5] h-4 rounded-full overflow-hidden">
             <div
               className="h-full bg-[#58cc02] transition-all duration-500 rounded-full"
               style={{ width: `${progressValue}%` }}
             />
           </div>
        </div>

        <div className="ml-6 flex items-center gap-2 bg-[#ffc800] text-white px-4 py-2 rounded-2xl border-b-4 border-[#e5a400] font-black text-sm">
           <Timer className="h-5 w-5" />
           {formatTime(timeLeft)}
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">

        {/* QUESTION AREA */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12">
          <div className="max-w-3xl mx-auto">
             <div className="flex items-center gap-3 mb-8">
               <div className="bg-[#1cb0f6] text-white px-4 py-1 rounded-xl border-b-4 border-[#1899d6] font-black text-xs">
                 QUESTION {currentIdx + 1}
               </div>
               <div className="text-[#afafaf] font-black text-xs uppercase tracking-widest">
                 {currentQuestion.subject || "General"} • {currentQuestion.marks} XP
               </div>
             </div>

             <h2 className="text-2xl md:text-3xl font-black text-[#4b4b4b] mb-10 leading-tight">
               {currentQuestion.text}
             </h2>

             {currentQuestion.imageUrl && (
               <div className="mb-8 rounded-3xl border-4 border-[#e5e5e5] overflow-hidden">
                 <Image src={currentQuestion.imageUrl} alt="Question" width={800} height={400} className="w-full object-contain" />
               </div>
             )}

             {currentQuestion.diagramSvg && (
                <div className="mb-8">
                   <DiagramRenderer svg={currentQuestion.diagramSvg} />
                </div>
             )}

             <RadioGroup
                value={answers[currentQuestion.id]?.toString()}
                onValueChange={(v) => handleAnswer(parseInt(v))}
                className="space-y-4"
             >
               {currentQuestion.options.map((opt: string, i: number) => (
                 <Label
                   key={i}
                   className={`flex items-center gap-4 p-5 rounded-2xl border-2 border-b-4 transition-all cursor-pointer ${
                     answers[currentQuestion.id] === i
                     ? "bg-[#ddf4ff] border-[#1cb0f6] text-[#1cb0f6]"
                     : "bg-white border-[#e5e5e5] hover:bg-[#f7f7f7]"
                   }`}
                 >
                   <RadioGroupItem value={i.toString()} className="h-6 w-6 border-2" />
                   <span className="font-bold text-lg">{opt}</span>
                 </Label>
               ))}
             </RadioGroup>
          </div>
        </div>

        {/* SIDEBAR PALETTE (DESKTOP) */}
        <aside className="hidden md:flex w-80 border-l-4 border-[#e5e5e5] flex-col p-8 bg-[#f7f7f7]">
          <h3 className="font-black text-[#afafaf] uppercase tracking-[0.2em] text-xs mb-6">Question Palette</h3>
          <div className="grid grid-cols-4 gap-3 overflow-y-auto flex-1 pr-2">
            {test.questions.map((q: any, i: number) => (
              <PaletteButton
                key={q.id}
                idx={i}
                status={getQuestionStatus(q.id)}
                current={currentIdx === i}
                onClick={setCurrentIdx}
              />
            ))}
          </div>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="mt-8 duo-button duo-button-primary w-full h-16 font-black text-lg"
          >
            {isSubmitting ? "SUBMITTING..." : "FINISH TEST"}
          </Button>
        </aside>
      </main>

      {/* FOOTER CONTROLS */}
      <footer className="h-24 border-t-4 border-[#e5e5e5] px-6 md:px-12 flex items-center justify-between bg-white shrink-0">
         <Button
           variant="ghost"
           onClick={() => setCurrentIdx(p => Math.max(0, p - 1))}
           disabled={currentIdx === 0}
           className="font-black text-[#afafaf] uppercase hover:text-[#4b4b4b]"
         >
           <ChevronLeft className="mr-2" /> Back
         </Button>

         <div className="flex gap-4">
            <Button
               variant="ghost"
               onClick={toggleReview}
               className={`font-black uppercase border-2 rounded-2xl h-12 px-6 ${markedForReview.has(currentQuestion.id) ? "text-[#ffc800] border-[#ffc800]" : "text-[#afafaf] border-[#e5e5e5]"}`}
            >
              <Flag className="mr-2 h-4 w-4" /> Review
            </Button>

            <Button
               onClick={() => currentIdx < test.questions.length - 1 ? setCurrentIdx(p => p + 1) : handleSubmit()}
               className={`duo-button h-12 px-10 font-black text-sm ${currentIdx === test.questions.length - 1 ? 'duo-button-primary' : 'duo-button-secondary'}`}
            >
              {currentIdx === test.questions.length - 1 ? "FINISH" : "NEXT"}
            </Button>
         </div>
      </footer>
    </div>
  );
}
