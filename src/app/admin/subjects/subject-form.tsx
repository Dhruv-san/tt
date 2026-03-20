"use client";

import { useState } from "react";
import { createSubject } from "@/lib/actions/subject-actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { toast } from "sonner";

export const SubjectForm = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const result = await createSubject(formData);
      if (result.success) {
        toast.success("Subject created successfully!");
        setOpen(false);
      } else {
        toast.error(result.error || "Failed to create subject");
      }
    } catch (error) {
      console.error("Subject Action Error:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-2xl font-bold px-6 py-6 shadow-lg shadow-primary/20 flex gap-2 h-auto">
          <Plus className="h-5 w-5" /> Add New Subject
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-[2.5rem]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight">Add New Subject</DialogTitle>
          <DialogDescription>
            Add a new subject category for students to practice.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-bold text-slate-700 ml-1">Subject Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g., Indian Constitution"
              required
              className="rounded-xl border-slate-200 focus:ring-primary focus:border-primary h-12"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-bold text-slate-700 ml-1">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Brief overview of the subject..."
              className="rounded-xl border-slate-200 focus:ring-primary focus:border-primary min-h-[100px]"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-xl font-bold px-6 border-slate-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20"
            >
              {loading ? "Creating..." : "Create Subject"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
