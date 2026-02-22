"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Clock, ChevronLeft, ChevronRight, Flag, Send, AlertCircle } from "lucide-react";
import { submitAttempt } from "@/lib/actions/test-actions";
import { toast } from "sonner";
import Image from "next/image";

export const TestInterface = ({ test, userId }: { test: any, userId: string }) => {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  const [timeLeft, setTimeLeft] = useState(test.duration * 60);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ":" : ""}${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentQuestion = test.questions[currentIdx];

  const handleAnswer = (optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const toggleReview = () => {
    setMarkedForReview((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const durationUsed = test.duration * 60 - timeLeft;
      await submitAttempt(test.id, userId, answers, durationUsed);
      toast.success("Test submitted successfully!");
      router.push("/tests/paper/results");
    } catch (error) {
      toast.error("Failed to submit test");
      setIsSubmitting(false);
    }
  };

  const getQuestionStatus = (qId: string) => {
    if (markedForReview.has(qId)) return "bg-purple-600 text-white shadow-md shadow-purple-200 ring-2 ring-purple-300";
    if (answers[qId] !== undefined) return "bg-emerald-600 text-white shadow-md shadow-emerald-200 ring-2 ring-emerald-300";
    return "bg-slate-100 hover:bg-slate-200 text-slate-600";
  };

  return (
    <div className="flex h-screen flex-col md:flex-row overflow-hidden bg-[#f4f7fa]">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 shadow-sm shrink-0 z-20">
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 rounded bg-blue-50 border border-blue-100 text-blue-700 font-bold text-sm">
               {test.category}
             </div>
             <h2 className="font-black text-slate-800 tracking-tight hidden sm:block">{test.title}</h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-200">
              <Clock className={`h-5 w-5 ${timeLeft < 300 ? "text-red-500 animate-pulse" : "text-primary"}`} />
              <span className={`font-mono text-xl font-black ${timeLeft < 300 ? "text-red-600" : "text-slate-700"}`}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-hidden p-4 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto h-full flex flex-col">
            <Card className="flex-1 flex flex-col shadow-xl border-none rounded-[2rem] overflow-hidden bg-white">
              <CardHeader className="bg-slate-50/50 border-b p-6 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white font-bold text-sm shadow-md shadow-primary/20">
                      {currentIdx + 1}
                    </span>
                    <span className="font-bold text-slate-600">Question {currentIdx + 1} of {test.questions.length}</span>
                  </div>
                  <Badge variant="secondary" className="px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 font-bold border-none">
                    +{currentQuestion.marks} Marks
                  </Badge>
                </div>
              </CardHeader>

              {/* Question Content - Scrollable */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10">
                <div className="space-y-8 pb-10">
                  <div className="text-2xl font-bold leading-[1.4] text-slate-800">
                    {currentQuestion.text}
                  </div>

                  {currentQuestion.imageUrl && (
                    <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-lg relative h-[400px] w-full bg-slate-50">
                      <Image
                        src={currentQuestion.imageUrl}
                        alt="Question Diagram"
                        fill
                        className="object-contain p-4"
                        unoptimized
                      />
                    </div>
                  )}

                  <RadioGroup
                    value={answers[currentQuestion.id]?.toString() || ""}
                    onValueChange={(val) => handleAnswer(parseInt(val))}
                    className="grid grid-cols-1 gap-4"
                  >
                    {currentQuestion.options.map((option: string, idx: number) => (
                      <Label
                        key={idx}
                        htmlFor={`q-${currentIdx}-${idx}`}
                        className={`flex items-center space-x-4 p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 ${answers[currentQuestion.id] === idx ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-sm" : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"}`}
                      >
                        <RadioGroupItem value={idx.toString()} id={`q-${currentIdx}-${idx}`} className="h-6 w-6 border-2 border-slate-300" />
                        <span className="text-lg font-semibold text-slate-700">{option}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                </div>
              </div>

              <CardFooter className="bg-slate-50 border-t p-6 flex flex-wrap justify-between gap-4 shrink-0 z-10">
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-xl border-2 font-bold px-6 h-12"
                    onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                    disabled={currentIdx === 0}
                  >
                    <ChevronLeft className="h-5 w-5 mr-1" /> Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className={`rounded-xl border-2 font-bold px-6 h-12 transition-all ${markedForReview.has(currentQuestion.id) ? "bg-purple-600 text-white border-purple-600 hover:bg-purple-700" : "hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200"}`}
                    onClick={toggleReview}
                  >
                    <Flag className="h-5 w-5 mr-2" />
                    {markedForReview.has(currentQuestion.id) ? "Reviewed" : "Review"}
                  </Button>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    size="lg"
                    className="rounded-xl font-bold px-6 h-12 border-2"
                    onClick={() => setCurrentIdx(prev => Math.min(test.questions.length - 1, prev + 1))}
                    disabled={currentIdx === test.questions.length - 1}
                  >
                    Skip <ChevronRight className="h-5 w-5 ml-1" />
                  </Button>
                  <Button
                    size="lg"
                    className="rounded-xl font-bold px-8 h-12 shadow-lg shadow-primary/20"
                    onClick={() => {
                       if (currentIdx < test.questions.length - 1) {
                         setCurrentIdx(prev => prev + 1);
                       } else {
                         toast.info("End of test! Click 'Submit Test' when finished.");
                       }
                    }}
                  >
                    Save & Next <ChevronRight className="h-5 w-5 ml-1" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
            <div className="mt-4 flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-wider ml-4">
               <AlertCircle className="h-4 w-4" />
               Your responses are auto-saved locally
            </div>
          </div>
        </main>
      </div>

      {/* Sidebar Palette */}
      <aside className="w-full md:w-96 bg-white border-l flex flex-col shadow-2xl shrink-0 z-30">
        <div className="p-8 flex-1 flex flex-col overflow-hidden">
          <div className="mb-10">
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter mb-2 uppercase">Question Palette</h3>
            <div className="h-1 w-12 bg-primary rounded-full" />
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar -mx-2 px-2 pb-6">
            <div className="grid grid-cols-5 gap-3">
              {test.questions.map((q: any, idx: number) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentIdx(idx)}
                  className={`h-12 rounded-xl text-sm font-black transition-all duration-200 ${currentIdx === idx ? "ring-4 ring-primary ring-offset-2 scale-110 z-10" : ""} ${getQuestionStatus(q.id)}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
            <h4 className="text-[10px] font-black mb-6 text-slate-400 uppercase tracking-[0.2em]">Summary</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 bg-emerald-600 rounded-md shadow-sm" />
                  <span className="text-xs font-bold text-slate-600">Answered</span>
                </div>
                <span className="text-xs font-black text-emerald-600">{Object.keys(answers).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 bg-purple-600 rounded-md shadow-sm" />
                  <span className="text-xs font-bold text-slate-600">Review</span>
                </div>
                <span className="text-xs font-black text-purple-600">{markedForReview.size}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 bg-slate-200 rounded-md shadow-sm" />
                  <span className="text-xs font-bold text-slate-600">Not Visited</span>
                </div>
                <span className="text-xs font-black text-slate-400">{test.questions.length - Object.keys(answers).length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-white border-t shrink-0">
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 h-16 text-xl font-black rounded-2xl shadow-xl shadow-emerald-100 transition-all active:scale-[0.98]"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : <><Send className="h-6 w-6 mr-3" /> Submit Test</>}
          </Button>
          <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-widest mt-4">
            Finish all sections before submission
          </p>
        </div>
      </aside>
    </div>
  );
};
