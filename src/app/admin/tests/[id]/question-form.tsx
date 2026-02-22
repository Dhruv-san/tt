"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { addQuestion, updateQuestion } from "@/lib/actions/test-actions";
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
import { Plus, ImagePlus, CheckCircle, Pencil } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const QuestionForm = ({
  testId,
  initialData,
  availableSubjects = ["General", "Mathematics", "Science", "History", "Geography", "Polity", "Economics", "English", "Reasoning"]
}: {
  testId: string,
  initialData?: any,
  availableSubjects?: string[]
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(initialData?.imageUrl || "");
  const [subject, setSubject] = useState<string>(initialData?.subject || availableSubjects[0] || "General");

  const handleUpload = () => {
    if (!window.cloudinary) {
      toast.error("Cloudinary widget not loaded yet. Please refresh.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    window.cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "gre_admin_uploads",
        sources: ["local", "url"],
        multiple: false,
        resourceType: "auto",
      },
      (error: any, result: any) => {
        if (!error && result && result.event === "success") {
          setImageUrl(result.info.secure_url);
          toast.success("Image uploaded!");
        }
      }
    );
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    if (imageUrl) formData.append("imageUrl", imageUrl);
    formData.append("subject", subject);

    try {
      if (initialData) {
        await updateQuestion(initialData.id, testId, formData);
        toast.success("Question updated!");
      } else {
        await addQuestion(testId, formData);
        toast.success("Question added!");
        setImageUrl("");
      }
      setOpen(false);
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
          <Button variant="ghost" size="sm" className="rounded-lg font-bold text-slate-400 hover:text-primary">
            <Pencil className="h-4 w-4 mr-2" /> Edit
          </Button>
        ) : (
          <Button className="rounded-xl font-bold shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-4 w-4" /> Add Question
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl rounded-[2rem] overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight">{initialData ? "Edit Question" : "Add New Question"}</DialogTitle>
          <DialogDescription>Fill in the details to save your question.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject" className="font-bold">Question Subject / Topic</Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select Subject" />
              </SelectTrigger>
              <SelectContent>
                {availableSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="text" className="font-bold">Question Text</Label>
            <Textarea id="text" name="text" defaultValue={initialData?.text} placeholder="Enter the question text..." className="rounded-xl min-h-[100px]" required />
          </div>

          <div className="space-y-2 p-4 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Label className="font-bold flex items-center gap-2 mb-2">
              <ImagePlus className="h-4 w-4 text-primary" />
              Diagram/Image (Optional)
            </Label>
            <div className="flex items-center gap-4">
              <Button type="button" variant="outline" onClick={handleUpload} className="bg-white rounded-lg font-bold text-xs">
                {imageUrl ? "Change Image" : "Upload Image"}
              </Button>
              {imageUrl && <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Ready</span>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {initialData?.options ? initialData.options.map((opt: string, i: number) => (
              <div key={i} className="space-y-2">
                <Label htmlFor={`option${i}`} className="font-bold text-[10px] uppercase text-slate-400">Option ${i+1}</Label>
                <Input id={`option${i}`} name="options" defaultValue={opt} className="rounded-xl" required />
              </div>
            )) : [0, 1, 2, 3].map(i => (
              <div key={i} className="space-y-2">
                <Label htmlFor={`option${i}`} className="font-bold text-[10px] uppercase text-slate-400">Option ${i+1}</Label>
                <Input id={`option${i}`} name="options" className="rounded-xl" required />
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="correctOption" className="font-bold">Correct Option (0-3)</Label>
              <Input id="correctOption" name="correctOption" type="number" min="0" max="3" defaultValue={initialData?.correctOption || 0} className="rounded-xl" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="marks" className="font-bold">Marks</Label>
              <Input id="marks" name="marks" type="number" defaultValue={initialData?.marks || 1} className="rounded-xl" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="explanation" className="font-bold">Explanation</Label>
            <Textarea id="explanation" name="explanation" defaultValue={initialData?.explanation} placeholder="Why is this the correct answer?" className="rounded-xl" />
          </div>
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button type="submit" disabled={loading} className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
              {loading ? "Saving..." : "Save Question"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
