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
    text: "A company is analyzing its Customer Lifecycle Value (CLV). They notice a high 'Churn Rate' in the 'Retention' stage of the CRM cycle. According to the RFM Model, which group of customers should the marketing team prioritize to most efficiently improve long-term profitability?",
    options: [
      "Customers with high Recency and high Frequency, but low Monetary value.",
      "Customers with low Recency, but high Frequency and high Monetary value.",
      "New customers who have only made one high-Monetary purchase (high Recency).",
      "Customers with low Recency, low Frequency, and low Monetary value."
    ],
    correctIndex: 1,
    trapType: "RFM Strategy Gap",
    topic: "Customer Relationship Management (CRM)"
  },
  {
    id: 2,
    text: "When an organization develops an Information Systems Strategy, it must ensure 'Strategic Alignment.' According to the Henderson-Venkatraman Strategic Alignment Model, what are the four fundamental domains that must be balanced?",
    options: [
      "Business Strategy, IT Strategy, Organizational Infrastructure, and IT Infrastructure.",
      "Data, Hardware, Software, and Human Resources.",
      "Cost, Quality, Speed, and Flexibility.",
      "Cloud Computing, Big Data, Cybersecurity, and Social Media."
    ],
    correctIndex: 0,
    trapType: "Alignment Domain Balance",
    topic: "Information Resources Management (IRM)"
  },
  {
    id: 3,
    text: "In the context of the Economic Order Quantity (EOQ) model, what happens to the optimal order quantity (Q^*) if the annual holding cost per unit increases, while the setup/ordering cost and annual demand remain constant?",
    options: [
      "The Q^* will increase to take advantage of economies of scale.",
      "The Q^* will decrease to reduce the total capital tied up in inventory.",
      "The Q^* will remain the same because demand has not changed.",
      "The Q^* will double to compensate for the higher holding risks."
    ],
    correctIndex: 1,
    trapType: "Inventory Optimization Logic",
    topic: "Supply & Logistics Management"
  },
  {
    id: 4,
    text: "You are a Team Leader. One of your members is high in 'Competence' but has recently shown low 'Commitment' to a new task. According to the Hersey-Blanchard Situational Leadership Model, which leadership style should you adopt for this specific individual?",
    options: [
      "S1: Directing (High Task, Low Relationship) – Give specific instructions and supervise closely.",
      "S2: Coaching (High Task, High Relationship) – Explain decisions and provide opportunity for clarification.",
      "S3: Supporting (Low Task, High Relationship) – Share ideas and facilitate in decision-making.",
      "S4: Delegating (Low Task, Low Relationship) – Turn over responsibility for decisions and implementation."
    ],
    correctIndex: 2,
    trapType: "Leadership Style Matching",
    topic: "Role Play (Management/Communication)"
  },
  {
    id: 5,
    text: "In the B2C E-Commerce value chain, the 'Last Mile' is often the most expensive and complex. Which of the following best describes the 'Disintermediation' phenomenon caused by the rise of e-commerce?",
    options: [
      "Adding more wholesalers to the supply chain to reach more global regions.",
      "The removal of traditional intermediaries (like retailers or brokers) to allow manufacturers to sell directly to consumers.",
      "Switching from a physical storefront to a 'Click-and-Mortar' hybrid model.",
      "Using third-party logistics (3PL) to handle all warehousing and shipping."
    ],
    correctIndex: 1,
    trapType: "Value Chain Evolution",
    topic: "E-Commerce"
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
      <Card className="p-6 md:p-8 bg-emerald-600 border-none text-white shadow-2xl rounded-[2.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl -mr-20 -mt-20 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="font-black uppercase tracking-widest text-sm">Diagnostic Engine v2.0</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black mb-4 tracking-tight leading-none uppercase">The 60-Second <br /><span className="text-emerald-200">Trap Test</span></h2>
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
      <Card className="p-6 md:p-8 bg-white border-none shadow-2xl rounded-[2.5rem] relative min-h-[450px] flex flex-col justify-between">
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
              <h3 className="text-xl md:text-2xl font-black text-slate-900 leading-tight tracking-tight">
                {question.text}
              </h3>
              <div className="grid gap-3">
                {question.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="group flex items-center justify-between p-4 md:p-5 text-left rounded-2xl border-2 border-slate-100 hover:border-emerald-500 hover:bg-emerald-50 transition-all duration-200"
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
    <Card className="p-6 md:p-8 bg-slate-950 border-none text-white shadow-2xl rounded-[2.5rem] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-emerald-500/10 blur-[120px] -z-10" />

      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 md:w-20 md:h-20 rounded-full bg-emerald-500/20 mb-6 border-4 border-emerald-500/30">
          <Zap className="text-emerald-400 fill-emerald-400" size={24} className="md:size-32" />
        </div>
        <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-2">Analysis Complete</h2>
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
