"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Clock, ChevronLeft, ChevronRight, Flag, Send } from "lucide-react";
import { submitAttempt } from "@/lib/actions/test-actions";
import { toast } from "sonner";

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
      await submitAttempt(test.id, userId, answers, test.duration * 60 - timeLeft);
      toast.success("Test submitted successfully!");
      router.push("/tests/results");
    } catch (error) {
      toast.error("Failed to submit test");
      setIsSubmitting(false);
    }
  };

  const getQuestionStatus = (qId: string) => {
    if (markedForReview.has(qId)) return "bg-purple-500 text-white";
    if (answers[qId] !== undefined) return "bg-green-500 text-white";
    return "bg-slate-200";
  };

  return (
    <div className="flex h-full flex-col md:flex-row overflow-hidden bg-slate-50">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-4 bg-white p-4 rounded-lg shadow-sm">
          <h2 className="text-lg font-bold truncate">{test.title}</h2>
          <div className="flex items-center gap-2 font-mono text-xl font-bold text-primary">
            <Clock className="h-5 w-5" />
            {formatTime(timeLeft)}
          </div>
        </div>

        <Card className="flex-1 flex flex-col shadow-sm">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <Badge variant="outline">Question {currentIdx + 1} of {test.questions.length}</Badge>
              <Badge variant="secondary">{currentQuestion.marks} Marks</Badge>
            </div>
          </CardHeader>
          <ScrollArea className="flex-1 p-6">
            <div className="space-y-6">
              <p className="text-xl font-medium leading-relaxed">
                {currentQuestion.text}
              </p>

              <RadioGroup
                value={answers[currentQuestion.id]?.toString()}
                onValueChange={(val) => handleAnswer(parseInt(val))}
                className="space-y-3"
              >
                {currentQuestion.options.map((option: string, idx: number) => (
                  <div
                    key={idx}
                    className={`flex items-center space-x-3 space-y-0 border p-4 rounded-lg cursor-pointer transition-colors ${answers[currentQuestion.id] === idx ? "border-primary bg-primary/5" : "hover:bg-slate-50"}`}
                    onClick={() => handleAnswer(idx)}
                  >
                    <RadioGroupItem value={idx.toString()} id={`q-${idx}`} />
                    <Label htmlFor={`q-${idx}`} className="flex-1 cursor-pointer text-base">{option}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </ScrollArea>
          <CardFooter className="border-t p-4 flex justify-between bg-slate-50">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>
              <Button
                variant="outline"
                className={markedForReview.has(currentQuestion.id) ? "bg-purple-100 border-purple-500 text-purple-700" : ""}
                onClick={toggleReview}
              >
                <Flag className="h-4 w-4 mr-1" /> Mark for Review
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="default"
                onClick={() => {
                   if (currentIdx < test.questions.length - 1) {
                     setCurrentIdx(prev => prev + 1);
                   } else {
                     toast.info("This is the last question. You can review your answers or submit.");
                   }
                }}
              >
                Save & Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardFooter>
        </Card>
      </div>

      {/* Sidebar Palette */}
      <div className="w-full md:w-80 bg-white border-l flex flex-col p-4">
        <div className="flex-1">
          <h3 className="font-bold mb-4">Question Palette</h3>
          <div className="grid grid-cols-5 gap-2">
            {test.questions.map((q: any, idx: number) => (
              <button
                key={q.id}
                onClick={() => setCurrentIdx(idx)}
                className={`h-10 w-10 rounded-md text-sm font-medium transition-all ${currentIdx === idx ? "ring-2 ring-primary ring-offset-2" : ""} ${getQuestionStatus(q.id)}`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-2">
            <h4 className="text-sm font-semibold mb-2 text-slate-500 uppercase">Legend</h4>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-green-500 rounded" /> <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-purple-500 rounded" /> <span>Review</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 bg-slate-200 rounded" /> <span>Not Visited</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 ring-2 ring-primary rounded" /> <span>Current</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <Button
            className="w-full bg-green-600 hover:bg-green-700 h-12 text-lg"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            <Send className="h-5 w-5 mr-2" /> Submit Test
          </Button>
        </div>
      </div>
    </div>
  );
};
