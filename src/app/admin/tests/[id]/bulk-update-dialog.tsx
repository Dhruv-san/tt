"use client";

import { useState } from "react";
import { bulkUpdateQuestions } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Settings2 } from "lucide-react";

export function BulkUpdateDialog({ testId }: { testId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [topic, setTopic] = useState("");
  const [tag, setTag] = useState("");

  async function handleBulkUpdate() {
    if (!topic || !tag) {
      toast.error("Please fill in both fields");
      return;
    }

    setLoading(true);
    try {
      await bulkUpdateQuestions(testId, topic, tag);
      toast.success("All questions updated!");
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error("Bulk update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-xl font-bold h-12 gap-2 border-slate-100 hover:bg-slate-50">
          <Settings2 className="h-4 w-4" /> Bulk Update Tags
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2rem] sm:max-w-[425px] p-10 border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-slate-800">Bulk Update Tags</DialogTitle>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Updates all questions in this test</p>
        </DialogHeader>
        <div className="space-y-6 py-8">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Universal Topic</Label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Number Systems"
              className="rounded-xl h-12 border-slate-200 font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Universal Serial Tag</Label>
            <Input
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="e.g., QUANT-01"
              className="rounded-xl h-12 border-slate-200 font-bold"
            />
          </div>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-xl font-black uppercase tracking-widest text-xs">Cancel</Button>
          <Button onClick={handleBulkUpdate} disabled={loading} className="rounded-xl font-black uppercase tracking-widest text-xs h-12 px-8">
            {loading ? "Updating..." : "Apply to All"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
