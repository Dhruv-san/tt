"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Brain, Zap, Clock, MousePointer2, Target } from "lucide-react";

interface ErrorTaxonomyViewProps {
  attempts: any[];
}

const ERROR_METADATA: Record<string, { label: string; icon: any; color: string; description: string }> = {
  conceptual_gap: {
    label: "Conceptual Gap",
    icon: Brain,
    color: "bg-rose-500",
    description: "You're missing the core concept here. Study before practicing more."
  },
  silly_mistake: {
    label: "Silly Mistake",
    icon: Zap,
    color: "bg-amber-500",
    description: "You know this — you're making careless errors. Slow down."
  },
  time_pressure: {
    label: "Time Pressure",
    icon: Clock,
    color: "bg-blue-500",
    description: "Running out of time is hurting you in this topic. Practice speed drills."
  },
  blind_guess: {
    label: "Blind Guess",
    icon: MousePointer2,
    color: "bg-slate-500",
    description: "You're skipping these without attempting. Negative marking cost alert."
  },
  trap_answer: {
    label: "Trap Answer",
    icon: Target,
    color: "bg-orange-500",
    description: "You're falling for the same wrong option. Classic misconception — see explanation."
  }
};

export function ErrorTaxonomyView({ attempts }: ErrorTaxonomyViewProps) {
  // Group by topic/tag
  const topicGroups: Record<string, any[]> = {};
  attempts.forEach(a => {
    const topic = a.question?.tagSerialNumber || a.question?.subject || "General";
    if (!topicGroups[topic]) topicGroups[topic] = [];
    topicGroups[topic].push(a);
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center gap-3">
        <AlertCircle className="h-6 w-6 text-rose-500" />
        <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Error Taxonomy Analysis</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {Object.entries(topicGroups).map(([topic, groupAttempts]) => {
          const errorCounts: Record<string, number> = {};
          groupAttempts.forEach(a => {
            const type = a.errorType || 'conceptual_gap';
            errorCounts[type] = (errorCounts[type] || 0) + 1;
          });

          return (
            <Card key={topic} className="border-none shadow-xl rounded-[2.5rem] bg-white overflow-hidden border border-slate-50">
              <CardHeader className="p-8 pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-black text-slate-800 uppercase">{topic}</h3>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {groupAttempts.length} Incorrect Attempts
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8 pt-0 space-y-6">
                <div className="space-y-4">
                  {Object.entries(ERROR_METADATA).map(([type, meta]) => {
                    const count = errorCounts[type] || 0;
                    if (count === 0) return null;
                    const percentage = (count / groupAttempts.length) * 100;
                    const Icon = meta.icon;

                    return (
                      <div key={type} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${meta.color} text-white`}>
                              <Icon size={14} />
                            </div>
                            <span className="text-sm font-black text-slate-700 uppercase tracking-tight">{meta.label}</span>
                          </div>
                          <span className="text-xs font-black text-slate-400">{count}x</span>
                        </div>
                        <Progress value={percentage} className="h-2 rounded-full bg-slate-100" />
                        <p className="text-[10px] font-bold text-slate-400 italic leading-tight">
                          {meta.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
