"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, ArrowRight, Brain } from "lucide-react";
import Link from "next/link";

interface ReviewSectionProps {
  topics: any[];
}

export function ReviewSection({ topics }: ReviewSectionProps) {
  if (topics.length === 0) return null;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
           <Brain className="h-5 w-5 text-emerald-600" />
           <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Due for Review</h2>
        </div>
        <Badge className="bg-emerald-100 text-emerald-700 border-none font-black text-[10px] uppercase tracking-widest px-3 py-1">
          {topics.length} Topics Ready
        </Badge>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {topics.map((item) => (
          <Card key={item.topic_name} className="min-w-[280px] border-none shadow-lg rounded-[2rem] bg-white overflow-hidden flex-shrink-0 group hover:shadow-xl transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest border-emerald-100 text-emerald-600 bg-emerald-50">
                  {item.status}
                </Badge>
                {item.days_overdue > 0 && (
                  <div className="flex items-center gap-1 text-rose-500 font-bold text-[10px] uppercase tracking-widest">
                    <Clock size={12} /> {item.days_overdue}d Overdue
                  </div>
                )}
              </div>

              <h3 className="text-lg font-black text-slate-800 uppercase mb-1 line-clamp-1">{item.topic_name}</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-6">Last Score: {Math.round(item.last_review_score * 100)}%</p>

              <Button asChild className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase text-xs tracking-widest rounded-xl group-hover:shadow-lg group-hover:shadow-emerald-200 transition-all">
                <Link href={`/tests/practice?tagId=${encodeURIComponent(item.topic_name)}`}>
                  Review Now <ArrowRight className="ml-2 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-xs text-slate-400 font-bold italic">"Don't let your progress decay. Spaced repetition ensures 95% retention."</p>
    </div>
  );
}
