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
  Send,
  Clock,
  Menu,
  X,
  AlertTriangle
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [markedForReview, setMarkedForReview] = useState<Set<string>>(new Set());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingResults, setPendingResults] = useState<any>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Ref to track time without triggering root re-renders
  const timeLeftRef = useRef(test.duration * 60);
  const answersRef = useRef(answers);
  const isSubmittingRef = useRef(isSubmitting);
  const questionTimesRef = useRef<Record<string, number>>({});
  const lastTimeRef = useRef(test.duration * 60);

  useEffect(() => {
    answersRef.current = answers;
    isSubmittingRef.current = isSubmitting;
  }, [answers, isSubmitting]);

  const handleTick = useCallback((time: number) => {
    timeLeftRef.current = time;
  }, []);

  // Track time per question
  useEffect(() => {
     const currentQuestionId = test.questions[currentIdx]?.id;
     if (!currentQuestionId) return;

     // Calculate time spent on PREVIOUS question when index changes
     // This is a simple approximation
     const timeSpent = lastTimeRef.current - timeLeftRef.current;
     questionTimesRef.current[currentQuestionId] = (questionTimesRef.current[currentQuestionId] || 0) + timeSpent;
     lastTimeRef.current = timeLeftRef.current;

  }, [currentIdx, test.questions]);

  const handleFinalSubmit = useCallback(async (currentUserId: string | null) => {
    if (isSubmittingRef.current) return;
    setIsSubmitting(true);
    try {
      const timeTaken = test.duration * 60 - timeLeftRef.current;
      const finalAnswers = pendingResults?.answers || answersRef.current;
      const finalTimes = pendingResults?.questionTimes || questionTimesRef.current;

      const result = await submitAttempt(test.id, currentUserId, finalAnswers, timeTaken, finalTimes);

      // Store result locally for the results page analytics
      localStorage.setItem("last_test_result", JSON.stringify(result));

      toast.success("Test submitted successfully!");

      const params = new URLSearchParams({
        score: result.score.toString(),
        total: test.totalMarks.toString(),
        correct: result.correctCount.toString(),
        incorrect: result.incorrectCount.toString()
      });
      router.push(`/tests/paper/results?${params.toString()}`);
    } catch (error) {
      console.error(error);
      toast.error("Failed to submit test");
      setIsSubmitting(false);
    }
  }, [test.id, test.duration, test.totalMarks, router, pendingResults]);

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;

    // Capture state in case of redirect/auth
    const timeTaken = test.duration * 60 - timeLeftRef.current;
    const sessionData = {
      answers: { ...answersRef.current },
      questionTimes: { ...questionTimesRef.current },
      timeTaken
    };

    // If guest, show auth modal instead of submitting directly
    if (!userId) {
      setPendingResults(sessionData);
      setIsAuthModalOpen(true);
      return;
    }

    handleFinalSubmit(userId);
  }, [userId, test.id, test.duration, handleFinalSubmit]);

  const currentQuestion = test.questions?.[currentIdx];

  const handleAnswer = useCallback((optionIdx: number) => {
    if (!currentQuestion) return;
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIdx
    }));
  }, [currentQuestion]);

  const toggleReview = useCallback(() => {
    if (!currentQuestion) return;
    setMarkedForReview(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  }, [currentQuestion]);

  const getQuestionStatus = useCallback((qId: string) => {
    if (markedForReview.has(qId)) return "bg-purple-600 text-white shadow-lg shadow-purple-200";
    if (answers[qId] !== undefined) return "bg-emerald-600 text-white shadow-lg shadow-emerald-200";
    return "bg-slate-100 text-slate-400 hover:bg-slate-200";
  }, [markedForReview, answers]);

  const unansweredCount = useMemo(() => {
    return (test.questions?.length || 0) - Object.keys(answers).length;
  }, [(test.questions?.length || 0), answers]);

  const handlePaletteClick = useCallback((idx: number) => {
    setCurrentIdx(idx);
    setIsPaletteOpen(false);
  }, []);

  // Data Integrity Check as suggested
  useEffect(() => {
    const invalidCount = (test.questions || []).filter((q: any) => !q.options || q.options.length === 0).length;
    if (invalidCount > 0) {
       console.error(`Data Integrity Error: ${invalidCount} questions are missing options in test ${test.id}`);
    }
  }, [test.questions, test.id]);

  if (!currentQuestion) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="text-center p-10 bg-white rounded-3xl shadow-xl border border-slate-100">
           <h2 className="text-2xl font-black text-slate-800 mb-4">No Questions Found</h2>
           <p className="text-slate-500 mb-6 font-bold uppercase text-[10px] tracking-widest">This test doesn'\''t have any questions configured yet.</p>
           <Button onClick={() => router.back()} className="rounded-xl font-black px-8">Go Back</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-[100dvh] bg-slate-50 relative">
      {/* Main Examination Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b flex items-center justify-between px-4 md:px-8 shrink-0 z-30">
          <div className="flex items-center gap-4">
             <div className="px-3 py-1 rounded bg-blue-50 border border-blue-100 text-blue-700 font-bold text-sm">
               {test.category}
             </div>
             <h2 className="font-black text-slate-800 tracking-tight hidden sm:block truncate max-w-[200px] md:max-w-md">{test.title}</h2>
          </div>

          <div className="flex items-center gap-2 md:gap-6">
            <TimerDisplay
              initialTime={test.duration * 60}
              onTimeUp={handleSubmit}
              onTick={handleTick}
            />
            <button
              onClick={() => setIsPaletteOpen(!isPaletteOpen)}
              className="md:hidden w-12 h-12 flex items-center justify-center rounded-xl bg-slate-900 text-white active:scale-95 transition-all touch-manipulation z-[210] shadow-xl shadow-slate-900/20"
              data-testid="palette-toggle"
            >
              {isPaletteOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar touch-pan-y pb-24 md:pb-32">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="rounded-[2.5rem] md:rounded-[3rem] border-none shadow-2xl shadow-slate-200 overflow-hidden bg-white">
              <CardHeader className="p-8 md:p-12 pb-0">
                <div className="flex items-center justify-between mb-8">
                  <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] md:text-xs px-4 md:px-5 py-1.5 md:py-2 rounded-full shadow-sm">
                    QUESTION {currentIdx + 1} OF {test.questions?.length || 0}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-slate-400 border-slate-200 font-bold text-[9px] md:text-[10px] uppercase tracking-widest px-3">
                      {currentQuestion.subject || "General"}
                    </Badge>
                    <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-none font-bold text-[9px] md:text-[10px] uppercase tracking-widest px-3">
                      {currentQuestion.type || "Conceptual"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-4">
                  <h1 className="text-xl md:text-3xl font-bold text-slate-800 leading-tight md:leading-snug">
                    {currentQuestion.text}
                  </h1>

                  {/* Diagram Support */}
                  {currentQuestion.diagramSvg && (
                    <DiagramRenderer svg={currentQuestion.diagramSvg} />
                  )}

                  {/* Legacy Image Support */}
                  {currentQuestion.imageUrl && (
                    <div className="rounded-2xl overflow-hidden border border-slate-100 shadow-lg my-6 bg-white flex items-center justify-center">
                      <Image
                        src={currentQuestion.imageUrl}
                        alt="Question diagram"
                        width={600}
                        height={400}
                        className="max-w-full h-auto"
                      />
                    </div>
                  )}
                </div>
              </CardHeader>

              <div className="p-8 md:p-12 pt-6">
                {(currentQuestion.options || []).length === 0 ? (
                  <div className="bg-rose-50 border border-rose-100 rounded-3xl p-10 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-rose-500 shadow-sm mb-6">
                       <AlertTriangle size={32} />
                    </div>
                    <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight mb-2">Options Missing</h3>
                    <p className="text-slate-500 font-bold text-sm leading-relaxed max-w-sm">
                      This question does not have any options configured in the database. Please contact an administrator.
                    </p>
                  </div>
                ) : (
                  <RadioGroup
                    key={currentQuestion.id}
                    value={answers[currentQuestion.id]?.toString()}
                    onValueChange={(val) => handleAnswer(parseInt(val))}
                    className="grid grid-cols-1 gap-4"
                  >
                    {(currentQuestion.options || []).map((option: string, i: number) => (
                      <div
                        key={i}
                        className={`group relative flex items-center p-5 md:p-7 rounded-[1.5rem] md:rounded-[2rem] border-2 transition-all cursor-pointer active:scale-[0.98] ${
                          answers[currentQuestion.id] === i
                            ? "border-primary bg-emerald-50/30 ring-1 ring-primary/20"
                            : "border-slate-100 bg-slate-50/30 hover:border-slate-200 hover:bg-slate-50"
                        }`}
                        onClick={() => handleAnswer(i)}
                      >
                        <RadioGroupItem
                          value={i.toString()}
                          id={`option-${i}`}
                          className="sr-only"
                        />
                        <div
                          className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center font-black text-sm md:text-base transition-all ${
                            answers[currentQuestion.id] === i
                              ? "bg-primary text-white shadow-lg shadow-primary/20 scale-110"
                              : "bg-white text-slate-400 group-hover:text-slate-600 shadow-sm"
                          }`}
                        >
                          {String.fromCharCode(65 + i)}
                        </div>
                        <Label
                          htmlFor={`option-${i}`}
                          className={`ml-5 md:ml-6 text-base md:text-xl font-bold cursor-pointer transition-all ${
                            answers[currentQuestion.id] === i ? "text-slate-800" : "text-slate-600"
                          }`}
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}
              </div>

              <CardFooter className="bg-slate-50 p-6 md:p-10 border-t border-slate-100">
                <div className="flex flex-col w-full gap-4">
                  {/* Mobile navigation row - Stacked then side-by-side */}
                  <div className="flex md:hidden flex-wrap gap-2 w-full justify-between items-center">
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
                      onClick={() => setCurrentIdx(prev => Math.min((test.questions?.length || 0) - 1, prev + 1))}
                      disabled={currentIdx === (test.questions?.length || 0) - 1}
                    >
                      Skip
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 min-w-[100px] rounded-xl font-bold px-3 h-10 shadow-lg shadow-primary/20 text-white bg-primary hover:bg-primary/90 text-xs touch-manipulation"
                      onClick={() => {
                         if (currentIdx < (test.questions?.length || 0) - 1) {
                           setCurrentIdx(prev => prev + 1);
                         } else {
                           toast.info("End of test! Click '\''Submit'\'' when finished.");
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
                        onClick={() => setCurrentIdx(prev => Math.min((test.questions?.length || 0) - 1, prev + 1))}
                        disabled={currentIdx === (test.questions?.length || 0) - 1}
                      >
                        Skip <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                      <Button
                        className="rounded-xl font-bold px-8 h-12 shadow-lg shadow-primary/20 text-white bg-primary hover:bg-primary/90 text-sm touch-manipulation"
                        onClick={() => {
                           if (currentIdx < (test.questions?.length || 0) - 1) {
                             setCurrentIdx(prev => prev + 1);
                           } else {
                             toast.info("End of test! Click '\''Submit'\'' when finished.");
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
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[220] md:hidden transition-all duration-300"
          onClick={() => setIsPaletteOpen(false)}
          data-testid="palette-backdrop"
        />
      )}

      {/* Sidebar Palette - Overlay on mobile */}
      <aside
        className={`fixed inset-y-0 right-0 w-[85%] max-w-[400px] z-[230] md:relative md:flex md:w-96 bg-white border-l shadow-2xl transition-transform duration-300 ease-in-out transform ${
          isPaletteOpen ? "translate-x-0" : "translate-x-full md:translate-x-0"
        } flex flex-col`}
      >
        <div className="p-6 md:p-8 flex-1 flex flex-col overflow-hidden">
          <div className="mb-6 md:mb-10 flex items-center justify-between">
            <div>
              <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tighter mb-2 uppercase">Palette</h3>
              <div className="h-1 w-12 bg-primary rounded-full" />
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
              {(test.questions || []).map((q: any, idx: number) => (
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
