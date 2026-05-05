"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  ChevronRight,
  Send,
  BrainCircuit,
  Trophy,
  ArrowLeft
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { finishPracticeSession } from "@/lib/actions/remedial-actions";

interface PracticeInterfaceProps {
  questions: any[];
  tagId: string;
  userId: string;
}

export function PracticeInterface({ questions, tagId, userId }: PracticeInterfaceProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  if (questions.length === 0) {
    return (
      <div className="container mx-auto py-20 px-6 text-center">
        <h2 className="text-2xl font-bold mb-4">No questions available for this topic yet.</h2>
        <Button asChild><Link href="/dashboard">Back to Dashboard</Link></Button>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  const handleSelect = (optionIdx: number) => {
    setAnswers({ ...answers, [currentQuestion.id]: optionIdx });
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctOption) score++;
    });

    try {
      await finishPracticeSession(userId, tagId, score, questions.length);
      setIsFinished(true);
      toast.success("Practice session completed! Schedule updated.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to save progress, but session is complete.");
      setIsFinished(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isFinished) {
    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctOption) score++;
    });

    return (
      <div className="container mx-auto py-20 px-6 max-w-2xl">
        <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white">
          <div className="bg-emerald-600 p-12 text-center text-white">
            <Trophy className="h-20 w-20 mx-auto mb-6 opacity-80" />
            <h2 className="text-4xl font-black uppercase tracking-tight">Session Complete!</h2>
            <p className="text-emerald-100 mt-2 font-medium">Topic: {tagId}</p>
          </div>
          <CardContent className="p-12 text-center space-y-8">
            <div className="space-y-2">
              <div className="text-6xl font-black text-emerald-600">{score} / {questions.length}</div>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">Total Correct</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
               <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-2xl font-black text-slate-800">{Math.round((score / questions.length) * 100)}%</div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Accuracy</div>
               </div>
               <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-2xl font-black text-slate-800">{questions.length}</div>
                  <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Questions</div>
               </div>
            </div>
            <div className="pt-6 space-y-4">
              <Button asChild className="w-full h-14 rounded-2xl font-black uppercase text-lg shadow-xl shadow-emerald-200">
                <Link href="/dashboard">Back to Dashboard</Link>
              </Button>
              <Button variant="ghost" className="w-full font-bold" onClick={() => window.location.reload()}>
                Try Another Session
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
             <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
                <ArrowLeft className="h-5 w-5" />
             </Button>
             <div>
                <h1 className="font-black text-slate-800 uppercase tracking-tight leading-none">Remedial Practice</h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{tagId}</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="hidden md:block w-48">
                <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-2 rounded-full" />
             </div>
             <Badge className="bg-emerald-100 text-emerald-700 border-none font-black text-xs uppercase px-3 py-1">
               {currentIdx + 1} / {questions.length}
             </Badge>
          </div>
        </div>
      </div>

      <main className="container mx-auto py-10 px-6 max-w-4xl">
        <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white mb-8">
           <CardHeader className="p-10 border-b border-slate-50">
              <div className="flex items-center gap-2 mb-4">
                <BrainCircuit className="h-5 w-5 text-emerald-500" />
                <span className="text-xs font-black text-emerald-600 uppercase tracking-widest">Targeted Remediation</span>
              </div>
              <h2 className="text-2xl font-bold text-slate-800 leading-relaxed">
                {currentQuestion.text}
              </h2>
           </CardHeader>
           <CardContent className="p-10 space-y-4">
              {currentQuestion.options.map((option: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`w-full p-6 rounded-2xl border-2 text-left transition-all flex items-center gap-4 group ${
                    answers[currentQuestion.id] === idx
                      ? "border-emerald-500 bg-emerald-50 shadow-md"
                      : "border-slate-100 hover:border-emerald-200 hover:bg-slate-50"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${
                    answers[currentQuestion.id] === idx
                      ? "bg-emerald-500 text-white"
                      : "bg-slate-100 text-slate-400 group-hover:bg-emerald-100 group-hover:text-emerald-500"
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  <span className={`font-bold ${
                    answers[currentQuestion.id] === idx ? "text-emerald-900" : "text-slate-600"
                  }`}>
                    {option}
                  </span>
                </button>
              ))}
           </CardContent>
           <CardFooter className="p-10 bg-slate-50 border-t border-slate-100 flex justify-between">
              <Button
                variant="outline"
                className="h-12 px-6 rounded-xl font-bold border-2"
                onClick={() => setCurrentIdx(prev => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
              >
                <ChevronLeft className="mr-2 h-4 w-4" /> Previous
              </Button>

              {currentIdx === questions.length - 1 ? (
                <Button
                  className="h-12 px-8 rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200"
                  onClick={handleFinish}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : <><Send className="mr-2 h-4 w-4" /> Finish Session</>}
                </Button>
              ) : (
                <Button
                  className="h-12 px-8 rounded-xl font-black shadow-lg shadow-primary/20"
                  onClick={() => setCurrentIdx(prev => Math.min(questions.length - 1, prev + 1))}
                >
                  Next Question <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
           </CardFooter>
        </Card>
      </main>
    </div>
  );
}
