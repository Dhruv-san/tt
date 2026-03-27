"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Send, Clock, LayoutList,
  Menu,
  X
} from "lucide-react";
import { toast } from "sonner";
import { submitAttempt } from "@/lib/actions/test-actions";
import Image from "next/image";
import { PostTestAuthModal } from "@/components/auth/post-test-auth-modal";

// Isolated Timer Component to prevent root re-renders every second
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
    <div className="flex items-center gap-2 bg-slate-50 px-3 md:px-4 py-2 rounded-full border border-slate-200">
      <Clock className={`h-4 w-4 md:h-5 md:w-5 ${timeLeft < 300 ? "text-red-500 animate-pulse" : "text-primary"}`} />
      <span className={`font-mono text-lg md:text-xl font-black ${timeLeft < 300 ? "text-red-600" : "text-slate-700"}`}>
        {formatTime}
      </span>
    </div>
  );
};

// Memoized Question Item to avoid re-renders
const PaletteButton = React.memo(({ idx, status, current, onClick }: { idx: number, status: string, current: boolean, onClick: (idx: number) => void }) => {
  return (
    <button
      onClick={() => onClick(idx)}
      className={`h-10 md:h-12 rounded-lg md:rounded-xl text-xs md:text-sm font-black transition-all duration-200 touch-manipulation ${current ? "ring-4 ring-primary ring-offset-2 scale-110 z-10" : ""} ${status}`}
    >
      {idx + 1}
    </button>
  );
});
PaletteButton.displayName = "PaletteButton";

// Diagram Renderer Component (Now using lightweight SVG strings)
const DiagramRenderer = ({ svg }: { svg: string }) => {
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-lg p-6 bg-white flex items-center justify-center min-h-[150px] w-full my-6">
      <div
        className="max-w-full overflow-x-auto flex items-center justify-center [&_svg]:max-w-full [&_svg]:h-auto"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  );
};

export const TestInterface = ({ test, userId }: { test: any, userId: string | null }) => {
  const router = useRouter();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [questionTime, setQuestionTime] = useState<Record<string, number>>({}); // tracks time spent per question ID in seconds
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingResults, setPendingResults] = useState<any>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Ref to track time without triggering root re-renders
  const timeLeftRef = useRef(test.duration * 60);
  const answersRef = useRef(answers);
  const questionTimeRef = useRef(questionTime);
  const isSubmittingRef = useRef(isSubmitting);
  const currentIdxRef = useRef(currentIdx);

  useEffect(() => {
    answersRef.current = answers;
    questionTimeRef.current = questionTime;
    isSubmittingRef.current = isSubmitting;
    currentIdxRef.current = currentIdx;
  }, [answers, questionTime, isSubmitting, currentIdx]);

  const handleTick = useCallback((time: number) => {
    timeLeftRef.current = time;

    // Also increment time for the current question
    const curQ = test.questions[currentIdxRef.current];
    if (curQ) {
      setQuestionTime(prev => ({
        ...prev,
        [curQ.id]: (prev[curQ.id] || 0) + 1
      }));
    }
  }, [test.questions]);

  const handleFinalSubmit = useCallback(async (currentUserId: string) => {
    console.log("[DEBUG] handleFinalSubmit called for user:", currentUserId);
    if (isSubmittingRef.current) return;

    // Immediate lock
    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const timeTaken = Math.max(0, test.duration * 60 - timeLeftRef.current);
      const finalAnswers = pendingResults?.answers || { ...answersRef.current };

      const finalQuestionTimes = pendingResults?.questionTime || { ...questionTimeRef.current };
      console.log("[SUBMITTING]:", { testId: test.id, userId: currentUserId, answersCount: Object.keys(finalAnswers).length });

      const result = await submitAttempt(test.id, currentUserId, finalAnswers, timeTaken, finalQuestionTimes);

      if (result) {
        toast.success("Test submitted successfully!");
        // Small delay to allow state to settle
        setTimeout(() => {
          router.push("/tests/paper/results");
        }, 500);
      } else {
        throw new Error("No result returned from server");
      }
    } catch (error) {
      console.error("[SUBMISSION_FAILED]:", error); toast.error(`Submission Error: ${error instanceof Error ? error.message : "Network problem"}`);
      toast.error("Failed to submit test. Please check your connection.");
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  }, [test.id, test.duration, router, pendingResults]);

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;

    // If guest, show auth modal instead of submitting directly
    if (!userId) {
      const timeTaken = test.duration * 60 - timeLeftRef.current;
      setPendingResults({
        answers: { ...answersRef.current },
        questionTime: { ...questionTimeRef.current },
        timeTaken
      });
      setIsAuthModalOpen(true);
      return;
    }

    handleFinalSubmit(userId);
  }, [userId, test.id, test.duration, handleFinalSubmit]);

  const currentQuestion = test.questions[currentIdx];

  const handleAnswer = useCallback((optionIdx: number) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIdx
    }));
  }, [currentQuestion.id]);

  const toggleReview = useCallback(() => {
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  }, [currentQuestion.id]);

  const getQuestionStatus = useCallback((qId: string) => {
    if (markedForReview.has(qId)) return "bg-purple-600 text-white shadow-lg shadow-purple-200";
    if (answers[qId] !== undefined) return "bg-emerald-600 text-white shadow-lg shadow-emerald-200";
    return "bg-slate-100 text-slate-400 hover:bg-slate-200";
  }, [markedForReview, answers]);

  const unansweredCount = useMemo(() => {
    return test.questions.length - Object.keys(answers).length;
  }, [test.questions.length, answers]);

  const handlePaletteClick = useCallback((idx: number) => {
    setCurrentIdx(idx);
    setIsPaletteOpen(false);
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-slate-50 relative overflow-hidden">
      {/* Main Examination Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b flex items-center justify-between px-4 md:px-8 shrink-0 z-40">
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 rounded bg-blue-50 border border-blue-100 text-blue-700 font-bold text-sm">
               {test.category}
             </div>
             <h2 className="font-black text-slate-800 tracking-tight hidden sm:block truncate max-w-[200px] md:max-w-md">{test.title}</h2>
          </div>

          {/* Desktop Progress Bar */}
          <div className="hidden md:flex flex-1 max-w-xs mx-8 flex-col gap-1.5">
            <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <span>Progress</span>
              <span>{Math.round((Object.keys(answers).length / test.questions.length) * 100)}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50">
              <div
                className="h-full bg-emerald-500 transition-all duration-500 ease-out"
                style={{ width: `${(Object.keys(answers).length / test.questions.length) * 100}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-6">
            <TimerDisplay
              initialTime={test.duration * 60}
              onTimeUp={handleSubmit}
              onTick={handleTick}
            />
            <button
              onClick={() => setIsPaletteOpen(!isPaletteOpen)}
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 transition-all touch-manipulation"
              data-testid="palette-toggle"
            >
              {isPaletteOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-hidden p-3 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto h-full flex flex-col">
            <Card className="flex-1 flex flex-col shadow-xl border-none rounded-[1.5rem] md:rounded-[2rem] overflow-hidden bg-white">
              <CardHeader className="bg-slate-50/50 border-b p-4 md:p-6 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white font-bold text-sm shadow-md shadow-primary/20">
                      {currentIdx + 1}
                    </span>
                    <span className="font-bold text-slate-600 text-sm md:text-base">Question {currentIdx + 1} of {test.questions.length}</span>
                  </div>
                  <Badge variant="secondary" className="px-3 md:px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 font-bold border-none text-[10px] md:text-xs">
                    +{currentQuestion.marks} Marks
                  </Badge>
                </div>
              </CardHeader>

              {/* Question Content - Scrollable */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-10 touch-pan-y">
                <div className="space-y-6 md:space-y-8 pb-10">
                  <div className="text-xl md:text-2xl font-bold leading-[1.4] text-slate-800 whitespace-pre-wrap">
                    {currentQuestion.text}
                  </div>

                  {currentQuestion.imageUrl && (
                    <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-lg relative h-[250px] md:h-[400px] w-full bg-slate-50">
                      <Image
                        src={currentQuestion.imageUrl}
                        alt="Question Diagram"
                        fill
                        className="object-contain p-4"
                        unoptimized
                      />
                    </div>
                  )}

                  {currentQuestion.diagramSvg && (
                    <DiagramRenderer svg={currentQuestion.diagramSvg} />
                  )}

                  <RadioGroup
                    value={answers[currentQuestion.id]?.toString() || ""}
                    onValueChange={(val) => handleAnswer(parseInt(val))}
                    className="grid grid-cols-1 gap-3 md:gap-4"
                  >
                    {currentQuestion.options.map((option: string, idx: number) => (
                      <Label
                        key={idx}
                        htmlFor={`q-${currentIdx}-${idx}`}
                        className={`flex items-center space-x-3 md:space-x-4 p-4 md:p-5 rounded-xl md:rounded-2xl border-2 cursor-pointer transition-all duration-200 touch-manipulation ${answers[currentQuestion.id] === idx ? "border-primary bg-primary/5 ring-4 ring-primary/10 shadow-sm" : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"}`}
                      >
                        <RadioGroupItem value={idx.toString()} id={`q-${currentIdx}-${idx}`} className="h-5 w-5 md:h-6 md:w-6 border-2 border-slate-300" />
                        <span className="text-base md:text-lg font-semibold text-slate-700">{option}</span>
                      </Label>
                    ))}
                  </RadioGroup>
                </div>
              </div>

              <CardFooter className="bg-white/95 backdrop-blur-sm border-t p-3 md:p-6 flex flex-col sm:flex-row justify-between gap-3 md:gap-4 shrink-0 z-40 sticky bottom-0">
                <div className="flex flex-col w-full gap-3">
                  {/* Mobile navigation row - Fixed and simple */}
                  <div className="flex md:hidden items-center gap-2 w-full overflow-x-auto no-scrollbar pb-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 min-w-[80px] rounded-xl border-2 font-bold px-3 h-10 text-xs touch-manipulation"
                      onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                      disabled={currentIdx === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" /> Prev
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className={`flex-1 min-w-[80px] rounded-xl border-2 font-bold px-3 h-10 text-xs transition-all touch-manipulation ${markedForReview.has(currentQuestion.id) ? "bg-purple-600 text-white border-purple-600" : ""}`}
                      onClick={toggleReview}
                    >
                      <Flag className="h-4 w-4 mr-1" /> Review
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex-1 min-w-[80px] rounded-xl font-bold px-3 h-10 border-2 text-xs touch-manipulation"
                      onClick={() => setCurrentIdx(prev => Math.min(test.questions.length - 1, prev + 1))}
                      disabled={currentIdx === test.questions.length - 1}
                    >
                      Skip
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 min-w-[100px] rounded-xl font-bold px-3 h-10 shadow-lg shadow-primary/20 text-white bg-primary hover:bg-primary/90 text-xs touch-manipulation"
                      onClick={() => {
                         if (currentIdx < test.questions.length - 1) {
                           setCurrentIdx(prev => prev + 1);
                         } else {
                           toast.info("End of test! Click 'Submit' when finished.");
                         }
                      }}
                    >
                      Next <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 min-w-[100px] rounded-xl font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3 h-10 shadow-lg shadow-emerald-100 transition-all active:scale-[0.98] touch-manipulation"
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "..." : "Submit"}
                    </Button>
                  </div>

                  {/* Desktop navigation row */}
                  <div className="hidden md:flex flex-row justify-between w-full items-center">
                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="rounded-xl border-2 font-bold px-6 h-12 text-sm touch-manipulation"
                        onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                        disabled={currentIdx === 0}
                      >
                        <ChevronLeft className="h-4 w-4 mr-2" /> Previous Question
                      </Button>
                      <Button
                        variant="outline"
                        className={`rounded-xl border-2 font-bold px-6 h-12 text-sm transition-all touch-manipulation ${markedForReview.has(currentQuestion.id) ? "bg-purple-600 text-white border-purple-600 hover:bg-purple-700" : "hover:bg-purple-50 hover:text-purple-600 hover:border-purple-200"}`}
                        onClick={toggleReview}
                      >
                        <Flag className="h-4 w-4 mr-2" />
                        {markedForReview.has(currentQuestion.id) ? "Marked for Review" : "Mark for Review"}
                      </Button>
                    </div>
                    <div className="flex gap-3">
                      <Button
                        variant="secondary"
                        className="rounded-xl font-bold px-6 h-12 border-2 text-sm touch-manipulation"
                        onClick={() => setCurrentIdx(prev => Math.min(test.questions.length - 1, prev + 1))}
                        disabled={currentIdx === test.questions.length - 1}
                      >
                        Skip <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                      <Button
                        className="rounded-xl font-bold px-8 h-12 shadow-lg shadow-primary/20 text-white bg-primary hover:bg-primary/90 text-sm touch-manipulation"
                        onClick={() => {
                           if (currentIdx < test.questions.length - 1) {
                             setCurrentIdx(prev => prev + 1);
                           } else {
                             toast.info("End of test! Click 'Submit' when finished.");
                           }
                        }}
                      >
                        Save & Next Question <ChevronRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </div>
    </CardFooter>
            </Card>
          </div>
        </main>
      </div>

      {/* Mobile Palette Backdrop */}
      {isPaletteOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] md:hidden transition-all duration-300"
          onClick={() => setIsPaletteOpen(false)}
          data-testid="palette-backdrop"
        />
      )}

      {/* Sidebar Palette - Overlay on mobile */}
      <aside
        className={`fixed inset-y-0 right-0 w-[85%] max-w-[400px] z-[160] md:relative md:flex md:w-96 bg-white border-l shadow-2xl transition-transform duration-300 ease-in-out transform ${
          isPaletteOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        } flex flex-col`}
      >
        <div className="p-6 md:p-8 flex-1 flex flex-col overflow-hidden">
          <div className="mb-6 md:mb-10 flex items-center justify-between">
            <div>
              <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tighter mb-2 uppercase">Palette</h3>
              <div className="h-1 w-12 bg-primary rounded-full" />

            {/* Progress Bar */}
            <div className="mt-4 mb-6">
              <div className="flex items-center justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                <div className="flex items-center gap-1.5">
                   <LayoutList className="h-3 w-3" />
                   <span>Test Progress</span>
                </div>
                <span>{Math.round((Object.keys(answers).length / test.questions.length) * 100)}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200/50 shadow-inner">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                  style={{ width: `${(Object.keys(answers).length / test.questions.length) * 100}%` }}
                />
              </div>
            </div>
            </div>
            <button
              className="md:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-600 active:scale-95 transition-all touch-manipulation"
              onClick={() => setIsPaletteOpen(false)}
              data-testid="palette-close-button"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar -mx-2 px-2 pb-6 touch-pan-y">
            <div className="grid grid-cols-5 gap-2 md:gap-3">
              {test.questions.map((q: any, idx: number) => (
                <PaletteButton
                  key={q.id}
                  idx={idx}
                  status={getQuestionStatus(q.id)}
                  current={currentIdx === idx}
                  onClick={handlePaletteClick}
                />
              ))}
            </div>
          </div>

          <div className="mt-4 md:mt-6 p-4 md:p-6 bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100">
            <h4 className="text-[10px] font-black mb-4 md:mb-6 text-slate-400 uppercase tracking-[0.2em]">Summary</h4>
            <div className="space-y-3 md:space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 md:h-4 md:w-4 bg-emerald-600 rounded-sm md:rounded-md shadow-sm" />
                  <span className="text-[10px] md:text-xs font-bold text-slate-600">Answered</span>
                </div>
                <span className="text-[10px] md:text-xs font-black text-emerald-600">{Object.keys(answers).length}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 md:h-4 md:w-4 bg-purple-600 rounded-sm md:rounded-md shadow-sm" />
                  <span className="text-[10px] md:text-xs font-bold text-slate-600">Review</span>
                </div>
                <span className="text-[10px] md:text-xs font-black text-purple-600">{markedForReview.size}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 md:h-4 md:w-4 bg-slate-200 rounded-sm md:rounded-md shadow-sm" />
                  <span className="text-[10px] md:text-xs font-bold text-slate-600">Unvisited</span>
                </div>
                <span className="text-[10px] md:text-xs font-black text-slate-400">{unansweredCount}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 md:p-8 bg-white border-t shrink-0">
          <Button
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-14 md:h-16 text-lg md:text-xl font-black rounded-xl md:rounded-2xl shadow-xl shadow-emerald-100 transition-all active:scale-[0.98] touch-manipulation"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : <><Send className="h-5 w-5 md:h-6 md:w-6 mr-2 md:mr-3" /> Submit</>}
          </Button>
        </div>
      </aside>
      <PostTestAuthModal
        isOpen={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        testTitle={test.title}
        onSuccess={(newUserId) => {
          setIsAuthModalOpen(false);
          handleFinalSubmit(newUserId);
        }}
      />
    </div>
  );
};
