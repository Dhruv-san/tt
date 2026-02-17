"use client";

import { useState } from "react";
import { addQuestion } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, ImagePlus } from "lucide-react";
import { toast } from "sonner";

export const QuestionForm = ({ testId }: { testId: string }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    try {
      await addQuestion(testId, formData);
      toast.success("Question added!");
      setOpen(false);
    } catch (error) {
      toast.error("Failed to add question");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl font-bold shadow-lg shadow-primary/20">
          <Plus className="mr-2 h-4 w-4" /> Add Question
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl rounded-[2rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight">Add New Question</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="text" className="font-bold">Question Text</Label>
            <Textarea id="text" name="text" placeholder="Enter the question text..." className="rounded-xl min-h-[100px]" required />
          </div>

          <div className="space-y-2 p-4 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Label htmlFor="image" className="font-bold flex items-center gap-2 mb-2">
              <ImagePlus className="h-4 w-4 text-primary" />
              Diagram/Image (Optional)
            </Label>
            <Input id="image" name="image" type="file" accept="image/*" className="bg-white rounded-lg" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="option0" className="font-bold text-xs uppercase tracking-widest text-slate-400">Option 1</Label>
              <Input id="option0" name="options" placeholder="First option" className="rounded-xl" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option1" className="font-bold text-xs uppercase tracking-widest text-slate-400">Option 2</Label>
              <Input id="option1" name="options" placeholder="Second option" className="rounded-xl" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option2" className="font-bold text-xs uppercase tracking-widest text-slate-400">Option 3</Label>
              <Input id="option2" name="options" placeholder="Third option" className="rounded-xl" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option3" className="font-bold text-xs uppercase tracking-widest text-slate-400">Option 4</Label>
              <Input id="option3" name="options" placeholder="Fourth option" className="rounded-xl" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="correctOption" className="font-bold">Correct Option (0-3)</Label>
              <Input id="correctOption" name="correctOption" type="number" min="0" max="3" defaultValue="0" className="rounded-xl" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="marks" className="font-bold">Marks</Label>
              <Input id="marks" name="marks" type="number" defaultValue="1" className="rounded-xl" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="explanation" className="font-bold">Explanation</Label>
            <Textarea id="explanation" name="explanation" placeholder="Why is this the correct answer?" className="rounded-xl" />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button type="submit" disabled={loading} className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
              {loading ? "Adding..." : "Add Question"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
