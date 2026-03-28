"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Layers, Tag, CheckCircle2 } from "lucide-react";
import { bulkUpdateQuestions } from "@/lib/actions/test-actions";
import { toast } from "sonner";

export function BulkUpdateDialog({ testId }: { testId: string }) {
  const [topic, setTopic] = useState("");
  const [tag, setTag] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBulkUpdate = async () => {
    if (!topic && !tag) {
      toast.error("Please provide at least a topic or a tag");
      return;
    }

    setIsSubmitting(true);
    try {
      await bulkUpdateQuestions(testId, topic, tag);
      toast.success("Bulk update successful for all questions!");
      setIsOpen(false);
      setTopic("");
      setTag("");
    } catch (error) {
      toast.error("Bulk update failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-11 rounded-xl border-slate-200 font-black text-[10px] uppercase tracking-widest text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-all">
          <Layers className="h-4 w-4 mr-2" /> Bulk Edit Metadata
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-3xl p-8 border-none shadow-2xl">
        <DialogHeader>
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6 mx-auto md:mx-0">
             <Layers size={32} />
          </div>
          <DialogTitle className="text-3xl font-black tracking-tight text-slate-900 leading-tight">
             Bulk Update <span className="text-emerald-600 italic">Questions.</span>
          </DialogTitle>
          <DialogDescription className="text-slate-400 font-bold pt-2">
             Apply a universal topic and tag to every question in this paper. Use this for quick organization.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-8">
          <div className="space-y-3">
            <Label htmlFor="topic" className="text-xs font-black uppercase tracking-widest text-slate-400">Target Topic</Label>
            <div className="relative group">
              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
              <Input
                id="topic"
                placeholder="e.g. Number Systems, Logistics Strategy"
                className="h-14 rounded-xl border-slate-100 pl-11 bg-slate-50/50 focus:ring-emerald-500 font-bold text-slate-700"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-3">
            <Label htmlFor="tag" className="text-xs font-black uppercase tracking-widest text-slate-400">Common Tag</Label>
            <div className="relative group">
              <Tag className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 group-hover:text-emerald-500 transition-colors" />
              <Input
                id="tag"
                placeholder="e.g. SSC-2024, HARD-SET"
                className="h-14 rounded-xl border-slate-100 pl-11 bg-slate-50/50 focus:ring-emerald-500 font-bold text-slate-700"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
              />
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setIsOpen(false)}
            className="h-14 flex-1 rounded-xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-50"
          >
            Cancel
          </Button>
          <Button
            onClick={handleBulkUpdate}
            disabled={isSubmitting}
            className="h-14 flex-[1.5] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-600/20 transition-all active:scale-[0.98]"
          >
            {isSubmitting ? "PROCESSING..." : (
              <span className="flex items-center gap-2">
                APPLY TO ALL QUESTIONS <CheckCircle2 size={16} />
              </span>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
