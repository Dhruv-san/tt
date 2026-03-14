"use client";

import { useState, useEffect } from "react";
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
  DialogDescription
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { addQuestion, updateQuestion } from "@/lib/actions/test-actions";
import { toast } from "sonner";
import {
  Plus,
  Tag,
  Brain,
  CheckCircle,
  X,
  ImagePlus,
  Code,
  AlertCircle,
  BarChart
} from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { Badge } from "@/components/ui/badge";

export function QuestionForm({ testId, initialData, cloudName }: { testId: string, initialData?: any, cloudName?: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || "");
  const [diagramSvg, setDiagramSvg] = useState(initialData?.diagramSvg || "");
  const [isCloudinaryReady, setIsCloudinaryReady] = useState(false);

  useEffect(() => {
    if (initialData) {
      setImageUrl(initialData.imageUrl || "");
      setDiagramSvg(initialData.diagramSvg || "");
    }
  }, [initialData]);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    try {
      formData.set("imageUrl", imageUrl);
      formData.set("diagramSvg", diagramSvg);

      if (initialData) {
        await updateQuestion(initialData.id, testId, formData);
        toast.success("Question updated!");
      } else {
        await addQuestion(testId, formData);
        toast.success("Question added!");
      }
      setOpen(false);
      if (!initialData) {
         setImageUrl("");
         setDiagramSvg("");
      }
    } catch (error) {
      toast.error("Failed to save question");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {initialData ? (
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg hover:bg-primary/5 hover:text-primary transition-colors">
            <Tag className="h-4 w-4" />
          </Button>
        ) : (
          <Button className="rounded-2xl h-14 px-8 font-black text-xs uppercase tracking-[0.15em] shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95 border-b-4 border-primary-foreground/20">
            <Plus className="h-5 w-5 mr-3" /> Add Question
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
        <DialogHeader className="p-10 pb-0">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-black text-slate-800 tracking-tight">{initialData ? "Edit Question" : "Create Question"}</DialogTitle>
              <DialogDescription className="font-bold text-[10px] uppercase tracking-widest text-slate-400">Question Content & Intelligence Metadata</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form action={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="text" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Question Content</Label>
              <Textarea id="text" name="text" defaultValue={initialData?.text} placeholder="Enter the question text..." className="rounded-2xl min-h-[120px] border-slate-200 p-6 text-lg font-medium" required />
            </div>
            <div className="space-y-2">
               <Label htmlFor="subject" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Subject</Label>
               <Input id="subject" name="subject" defaultValue={initialData?.subject || "General"} className="rounded-2xl h-12 border-slate-200 font-bold" />
               <Label htmlFor="topic" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 mt-4">Topic</Label>
               <Input id="topic" name="topic" defaultValue={initialData?.topic} placeholder="e.g. Algebra" className="rounded-2xl h-12 border-slate-200 font-bold" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
               <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Answer Options</Label>
               <div className="grid grid-cols-1 gap-3">
                {(initialData?.options || ["", "", "", ""]).map((opt: string, i: number) => (
                  <div key={i} className="flex items-center gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-100 pr-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center font-black text-slate-400 text-xs shadow-sm">{String.fromCharCode(65 + i)}</div>
                    <Input id={`option${i}`} name="options" defaultValue={opt} className="rounded-xl border-none shadow-none bg-transparent h-10 font-bold" placeholder={`Option ${i+1}`} required />
                  </div>
                ))}
               </div>
            </div>

            <div className="space-y-8">
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="correctOption" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Correct Choice</Label>
                    <Select name="correctOption" defaultValue={(initialData?.correctOption || 0).toString()}>
                      <SelectTrigger className="rounded-2xl h-14 border-slate-200 font-black">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {[0, 1, 2, 3].map(i => (
                          <SelectItem key={i} value={i.toString()}>Option {String.fromCharCode(65 + i)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="difficulty" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Difficulty</Label>
                    <Select name="difficulty" defaultValue={initialData?.difficulty || "MEDIUM"}>
                      <SelectTrigger className="rounded-2xl h-14 border-slate-200 font-black">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="EASY">Easy</SelectItem>
                        <SelectItem value="MEDIUM">Medium</SelectItem>
                        <SelectItem value="HARD">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
               </div>

               <div className="space-y-2">
                <Label htmlFor="explanation" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Step-by-Step Explanation</Label>
                <Textarea id="explanation" name="explanation" defaultValue={initialData?.explanation} placeholder="Why is this correct?" className="rounded-2xl min-h-[140px] border-slate-200 p-6" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-8 border-t border-slate-50 p-10">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl font-black uppercase tracking-widest text-xs h-12 px-8">Discard</Button>
            <Button type="submit" disabled={loading} className="rounded-xl font-black uppercase tracking-widest text-xs h-12 px-10 shadow-xl shadow-primary/20 bg-primary text-white">
              {loading ? "Processing..." : (initialData ? "Save Changes" : "Create Question")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
