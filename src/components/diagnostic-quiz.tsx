"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Timer, Brain, Zap, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface Question {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
  trapType: string;
  topic: string;
}

const TRAP_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "True or False: The speed of light is constant in all mediums (glass, water, vacuum).",
    options: ["True", "False"],
    correctIndex: 1,
    trapType: "Conceptual Overgeneralization",
    topic: "Physics: Optics"
  },
  {
    id: 2,
    text: "Which value is strictly larger?",
    options: ["2/3", "0.66", "They are equal"],
    correctIndex: 0,
    trapType: "Precision/Rounding Trap",
    topic: "Mathematics: Fractions"
  },
  {
    id: 3,
    text: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?",
    options: ["$0.10", "$0.05", "$0.15"],
    correctIndex: 1,
    trapType: "Cognitive Reflection (Impulse)",
    topic: "Quantitative Aptitude"
  },
  {
    id: 4,
    text: "If 5 machines take 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?",
    options: ["100 Minutes", "5 Minutes", "1 Minute"],
    correctIndex: 1,
    trapType: "Linear Scaling Illusion",
    topic: "Logical Reasoning"
  },
  {
    id: 5,
    text: "Is there a spelling or grammatical error in this sentence: 'The occurrence of the incident was unnecessary.'",
    options: ["Yes, Spelling", "Yes, Grammar", "No Error"],
    correctIndex: 2,
    trapType: "Over-analysis Trap",
    topic: "English: Grammar"
  }
];

export function DiagnosticQuiz() {
  const [step, setStep] = useState<'intro' | 'quiz' | 'results'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [isFinished, setIsFinished] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 'quiz' && timeLeft > 0 && !isFinished) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && !isFinished) {
      handleFinish();
    }
    return () => clearInterval(timer);
  }, [step, timeLeft, isFinished]);

  const handleStart = () => {
    setStep('quiz');
  };

  const handleAnswer = (idx: number) => {
    const newAnswers = [...answers, idx];
    setAnswers(newAnswers);

    if (currentIdx < TRAP_QUESTIONS.length - 1) {
      setCurrentIdx(currentIdx + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setIsFinished(true);
    setStep('results');

    // Calculate weaknesses
    const weaknesses = TRAP_QUESTIONS.filter((q, i) => answers[i] !== q.correctIndex)
      .map(q => ({ topic: q.topic, type: q.trapType }));

    localStorage.setItem('diagnostic_results', JSON.stringify({
      score: answers.filter((a, i) => a === TRAP_QUESTIONS[i].correctIndex).length,
      total: TRAP_QUESTIONS.length,
      weaknesses,
      timeTaken: 60 - timeLeft,
      completedAt: new Date().toISOString()
    }));
  };

  if (step === 'intro') {
    return (
      <Card className="p-8 bg-emerald-600 border-none text-white shadow-2xl rounded-[2.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl -mr-20 -mt-20 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-black uppercase tracking-widest text-sm">Diagnostic Engine v2.0</span>
          </div>
          <h2 className="text-4xl font-black mb-4 tracking-tight leading-none uppercase">The 60-Second <br /><span className="text-emerald-200">Trap Test</span></h2>
          <p className="text-emerald-50/80 font-bold mb-8 max-w-sm">94% of aspirants fall for these common exam traps. Can you spot them in under a minute?</p>
          <Button
            onClick={handleStart}
            className="w-full h-16 bg-white text-emerald-600 hover:bg-emerald-50 text-xl font-black rounded-2xl shadow-xl shadow-black/10 active:scale-95 transition-all"
          >
            START DIAGNOSTIC <Zap className="ml-2 fill-current" size={20} />
          </Button>
        </div>
      </Card>
    );
  }

  if (step === 'quiz') {
    const question = TRAP_QUESTIONS[currentIdx];
    return (
      <Card className="p-8 bg-white border-none shadow-2xl rounded-[2.5rem] relative min-h-[450px] flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center mb-8">
            <div className="flex gap-1">
              {TRAP_QUESTIONS.map((_, i) => (
                <div
                  key={i}
                  className={`h-2 w-8 rounded-full transition-all duration-500 ${
                    i === currentIdx ? 'bg-emerald-600 w-12' : i < currentIdx ? 'bg-emerald-200' : 'bg-slate-100'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 font-black text-slate-900 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
              <Timer size={18} className={timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-emerald-600'} />
              <span>{timeLeft}s</span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <span className="text-emerald-600 font-black text-xs uppercase tracking-[0.2em]">{question.topic}</span>
              <h3 className="text-2xl font-black text-slate-900 leading-tight tracking-tight">
                {question.text}
              </h3>
              <div className="grid gap-3">
                {question.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="group flex items-center justify-between p-5 text-left rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-200"
                  >
                    <span className="font-bold text-slate-700 group-hover:text-emerald-700">{opt}</span>
                    <ArrowRight size={18} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </Card>
    );
  }

  const score = answers.filter((a, i) => a === TRAP_QUESTIONS[i].correctIndex).length;
  const incorrectQuestions = TRAP_QUESTIONS.filter((q, i) => answers[i] !== q.correctIndex);

  return (
    <Card className="p-8 bg-slate-950 border-none text-white shadow-2xl rounded-[2.5rem] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-emerald-500/10 blur-[120px] -z-10" />

      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/20 mb-6 border-4 border-emerald-500/30">
          <Zap className="text-emerald-400 fill-emerald-400" size={32} />
        </div>
        <h2 className="text-3xl font-black uppercase tracking-tight mb-2">Analysis Complete</h2>
        <p className="text-slate-400 font-bold">You scored {score}/{TRAP_QUESTIONS.length}</p>
      </div>

      <div className="space-y-4 mb-8">
        <p className="text-xs font-black uppercase tracking-widest text-emerald-500">Detected Weaknesses:</p>
        {incorrectQuestions.length > 0 ? (
          incorrectQuestions.map((q, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <AlertCircle className="text-red-400 shrink-0" size={20} />
              <div>
                <p className="font-black text-sm uppercase tracking-tight text-white mb-1">{q.topic}</p>
                <p className="text-xs font-bold text-slate-400">{q.trapType}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="flex gap-4 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
            <CheckCircle2 className="text-emerald-400 shrink-0" size={20} />
            <div>
              <p className="font-black text-sm uppercase tracking-tight text-white mb-1">Trap-Resistant</p>
              <p className="text-xs font-bold text-slate-400">Excellent attention to detail detected.</p>
            </div>
          </div>
        )}
      </div>

      <Button
        onClick={() => router.push('/register')}
        className="w-full h-16 bg-emerald-600 hover:bg-emerald-500 text-white text-lg font-black rounded-2xl shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
      >
        CLAIM YOUR FULL REPORT <ArrowRight className="ml-2" />
      </Button>
      <p className="text-center mt-4 text-[10px] font-black uppercase tracking-widest text-slate-500">Free for a limited time</p>
    </Card>
  );
}
