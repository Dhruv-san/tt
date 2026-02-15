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
import { Plus } from "lucide-react";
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
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Question
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Question</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="text">Question Text</Label>
            <Textarea id="text" name="text" placeholder="What is the capital of India?" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="option0">Option 1</Label>
              <Input id="option0" name="options" placeholder="Delhi" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option1">Option 2</Label>
              <Input id="option1" name="options" placeholder="Mumbai" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option2">Option 3</Label>
              <Input id="option2" name="options" placeholder="Kolkata" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="option3">Option 4</Label>
              <Input id="option3" name="options" placeholder="Chennai" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="correctOption">Correct Option Index (0-3)</Label>
              <Input id="correctOption" name="correctOption" type="number" min="0" max="3" defaultValue="0" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="marks">Marks</Label>
              <Input id="marks" name="marks" type="number" defaultValue="1" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="explanation">Explanation</Label>
            <Textarea id="explanation" name="explanation" placeholder="Delhi is the capital of India." />
          </div>
          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Adding..." : "Add Question"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
