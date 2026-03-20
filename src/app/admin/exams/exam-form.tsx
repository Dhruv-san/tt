"use client";

import { useState } from "react";
import { createExam } from "@/lib/actions/exam-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export function ExamForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      await createExam(formData);
      toast.success("Exam created successfully!");
      setOpen(false);
    } catch (error) {
      console.error("Exam Action Error:", error);
      toast.error("Failed to create exam");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-2xl font-bold px-6 py-6 h-auto shadow-lg shadow-primary/20">
          <Plus className="mr-2 h-5 w-5" /> Add New Exam
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-[2rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-3xl font-black tracking-tighter">Add New Exam</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            Add a new competitive exam category for students to prepare for.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="p-8 pt-4 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Exam Name</Label>
            <Input id="name" name="name" placeholder="e.g., UPSC CSE" className="rounded-xl border-slate-200 focus:ring-primary h-12" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Description</Label>
            <Textarea id="description" name="description" placeholder="Brief overview of the exam..." className="rounded-xl border-slate-200 focus:ring-primary min-h-[100px]" />
          </div>
          <div className="flex gap-4 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="flex-1 rounded-xl h-12 font-bold">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 rounded-xl h-12 font-bold shadow-lg shadow-primary/20">
              {loading ? "Creating..." : "Create Exam"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
