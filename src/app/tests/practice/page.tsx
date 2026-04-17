"use client";

import { useEffect, useState, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getTopicPractice } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Award,
  Clock,
  BrainCircuit,
  LayoutDashboard,
  RotateCcw,
  Target
} from "lucide-react";
import { toast } from "sonner";

function PracticeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const topic = searchParams.get("topic") || "General";

  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [startTime] = useState(Date.now());
  const [durationUsed, setDurationUsed] = useState(0);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const data = await getTopicPractice(topic);
        if (data.length === 0) {
          toast.error("No specific questions found for this topic yet.");
        }
        setQuestions(data);
      } catch (err) {
        toast.error("Failed to load practice questions.");
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [topic]);

  const currentQuestion = questions[currentIdx];

  const handleAnswer = (optionIdx: number) => {
    setAnswers(prev => ({ ...prev, [currentQuestion.id]: optionIdx }));
  };

  const finishPractice = () => {
    setDurationUsed(Math.floor((Date.now() - startTime) / 1000));
    setIsFinished(true);
  };

  const results = useMemo(() => {
    if (!isFinished) return null;
    let correct = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctOption) correct++;
    });
    return {
      total: questions.length,
      correct,
      incorrect: Object.keys(answers).length - correct,
      skipped: questions.length - Object.keys(answers).length,
      accuracy: questions.length > 0 ? (correct / questions.length) * 100 : 0
    };
  }, [isFinished, questions, answers]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-10">
       <BrainCircuit className="h-12 w-12 text-emerald-600 animate-pulse mb-4" />
       <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Assembling personalized practice set...</p>
    </div>
  );

  if (questions.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-10 text-center">
       <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-8">
          <BrainCircuit className="h-10 w-10 text-slate-200" />
       </div>
       <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight mb-2">Topic Pool Empty</h2>
       <p className="text-slate-500 font-medium max-w-xs mb-8">We haven't indexed specific remedial questions for "{topic}" yet.</p>
       <Button onClick={() => router.back()} className="rounded-xl font-bold px-8">Go Back</Button>
    </div>
  );

  if (isFinished && results) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
           <div className="text-center mb-12">
              <div className="w-20 h-20 bg-emerald-600 rounded-[2.5rem] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-emerald-200">
                 <Award className="h-10 w-10" />
              </div>
              <h1 className="text-4xl font-black text-slate-800 tracking-tighter uppercase">Remedial Complete</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-3 opacity-60">Personalized Practice Results</p>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <Card className="border-none shadow-xl rounded-[2rem] bg-white p-8 text-center">
                 <CheckCircle className="h-8 w-8 text-emerald-600 mx-auto mb-4" />
                 <div className="text-3xl font-black text-slate-800">{results.correct}</div>
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Correct</div>
              </Card>
              <Card className="border-none shadow-xl rounded-[2rem] bg-white p-8 text-center">
                 <Target className="h-8 w-8 text-orange-600 mx-auto mb-4" />
                 <div className="text-3xl font-black text-slate-800">{Math.round(results.accuracy)}%</div>
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Accuracy</div>
              </Card>
              <Card className="border-none shadow-xl rounded-[2rem] bg-white p-8 text-center">
                 <Clock className="h-8 w-8 text-blue-600 mx-auto mb-4" />
                 <div className="text-3xl font-black text-slate-800">{Math.floor(durationUsed / 60)}m {durationUsed % 60}s</div>
                 <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Duration</div>
              </Card>
           </div>

           <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => window.location.reload()} variant="outline" className="h-14 rounded-2xl font-black px-10 border-2">
                 <RotateCcw className="h-5 w-5 mr-2" /> RE-TRY SET
              </Button>
              <Button onClick={() => router.push("/dashboard")} className="h-14 rounded-2xl font-black px-10 shadow-xl shadow-primary/20">
                 <LayoutDashboard className="h-5 w-5 mr-2" /> MY DASHBOARD
              </Button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
       <div className="sticky top-0 z-[100] bg-white border-b border-slate-100 p-4">
          <div className="container mx-auto max-w-4xl flex items-center justify-between">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
                   <BrainCircuit className="h-5 w-5" />
                </div>
                <div>
                   <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">Practice: {topic}</h3>
                   <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Question {currentIdx + 1} of {questions.length}</div>
                </div>
             </div>
             <Button variant="ghost" onClick={finishPractice} className="font-black text-xs uppercase tracking-widest text-rose-600 hover:bg-rose-50">End Session</Button>
          </div>
          <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-1 absolute bottom-0 left-0 right-0 rounded-none bg-slate-50" />
       </div>

       <main className="container mx-auto max-w-4xl py-12 px-6">
          <div className="mb-12">
             <Badge className="bg-emerald-50 text-emerald-600 font-black text-[10px] uppercase tracking-widest border-none px-4 py-1.5 rounded-full mb-6">
                Active Training Module
             </Badge>
             <h2 className="text-2xl md:text-3xl font-black text-slate-800 leading-tight">
                {currentQuestion.text}
             </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 mb-12">
             {currentQuestion.options.map((option: string, i: number) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className={`w-full text-left p-6 rounded-[1.5rem] border-2 transition-all duration-300 flex items-center gap-6 group ${
                    answers[currentQuestion.id] === i
                    ? "border-emerald-600 bg-emerald-50 shadow-lg shadow-emerald-100/50"
                    : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                   <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm transition-colors ${
                     answers[currentQuestion.id] === i
                     ? "bg-emerald-600 text-white"
                     : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                   }`}>
                      {String.fromCharCode(65 + i)}
                   </div>
                   <span className={`text-lg font-bold ${answers[currentQuestion.id] === i ? "text-emerald-900" : "text-slate-600"}`}>
                      {option}
                   </span>
                </button>
             ))}
          </div>

          <div className="flex items-center justify-between pt-12 border-t border-slate-50">
             <Button
               variant="ghost"
               disabled={currentIdx === 0}
               onClick={() => setCurrentIdx(prev => prev - 1)}
               className="font-black text-xs uppercase tracking-widest text-slate-400"
             >
                <ChevronLeft className="h-4 w-4 mr-2" /> Previous
             </Button>

             {currentIdx === questions.length - 1 ? (
                <Button onClick={finishPractice} className="rounded-2xl font-black px-10 h-14 shadow-xl shadow-primary/20">
                   FINISH PRACTICE <CheckCircle className="ml-2 h-5 w-5" />
                </Button>
             ) : (
                <Button onClick={() => setCurrentIdx(prev => prev + 1)} className="rounded-2xl font-black px-10 h-14 shadow-xl shadow-primary/20">
                   NEXT QUESTION <ChevronRight className="ml-2 h-5 w-5" />
                </Button>
             )}
          </div>
       </main>
    </div>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PracticeContent />
    </Suspense>
  );
}
