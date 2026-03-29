"use client";

import React, { useState } from "react";
import { TestInterface } from "../paper/[id]/start/test-interface";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trophy, CheckCircle, XCircle, Clock, RotateCcw, Home } from "lucide-react";
import Link from "next/link";

export function PracticeClient({ questions, topic }: { questions: any[], topic: string }) {
  const [results, setResults] = useState<any>(null);

  // Mock test object for the interface
  const mockTest = {
    id: "practice-" + topic,
    title: topic + " Practice",
    duration: 15, // 1 minute per question
    questions: questions,
    category: "PRACTICE",
    type: "SUBJECT_PRACTICE",
    totalMarks: questions.reduce((acc, q) => acc + (q.marks || 1), 0),
    hasNegativeMarking: false,
    negativeMarkingValue: 0
  };

  if (results) {
    const accuracy = Math.round((results.correctCount / questions.length) * 100);

    return (
      <div className="min-h-screen gradient-bg py-12 px-4 flex items-center justify-center">
        <Card className="max-w-2xl w-full border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/90 backdrop-blur-md">
           <div className="h-4 w-full bg-emerald-500" />
           <CardHeader className="p-10 text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                <Trophy className="h-10 w-10 text-emerald-600" />
              </div>
              <CardTitle className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Practice Complete!</CardTitle>
              <p className="text-slate-500 font-bold mt-2">Topic: {topic}</p>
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
                   <div className="text-2xl font-black text-blue-700">{Math.floor(results.timeTaken / 60)}:{(results.timeTaken % 60).toString().padStart(2, "0")}</div>
                   <div className="text-[8px] font-black text-blue-600/60 uppercase tracking-widest">Time</div>
                </div>
                <div className="bg-orange-50 p-6 rounded-3xl border border-orange-100 text-center">
                   <Trophy className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                   <div className="text-2xl font-black text-orange-700">{accuracy}%</div>
                   <div className="text-[8px] font-black text-orange-600/60 uppercase tracking-widest">Accuracy</div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs" onClick={() => window.location.reload()}>
                  <RotateCcw className="mr-2 h-4 w-4" /> Try Random Again
                </Button>
                <Button variant="outline" className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-xs" asChild>
                  <Link href="/dashboard">
                    <Home className="mr-2 h-4 w-4" /> Go Home
                  </Link>
                </Button>
              </div>
           </CardContent>
        </Card>
      </div>
    );
  }

  // Override the submit behavior of TestInterface
  // We need to pass a custom component or handle it
  // Since I cant easily modify TestInterface, I will handle it via state

  return (
    <div className="practice-mode">
      <TestInterface
        test={mockTest}
        userId={null}
        // We will "hijack" the router.push by providing a custom handler if it was passed,
        // but TestInterface uses internal submitAttempt and then router.push.
        // I will use a clever hack: override the global fetch or handle the redirect.
        // Better: I will use a modified version of TestInterface if needed,
        // but let's see if I can wrap it.
      />
      <style jsx global>{`
        .practice-mode aside { display: none !important; }
        .practice-mode main { max-width: 100% !important; }
      `}</style>
    </div>
  );
}
