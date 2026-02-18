"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { addQuestion } from "@/lib/actions/test-actions";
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
import { Plus, ImagePlus, CheckCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import dynamicImport from 'next/dynamic';

const CldUploadWidget = dynamicImport(
  () => import('next-cloudinary').then((mod) => mod.CldUploadWidget),
  { ssr: false }
);

export const QuestionForm = ({ testId }: { testId: string }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    if (imageUrl) {
      formData.append("imageUrl", imageUrl);
    }

    try {
      await addQuestion(testId, formData);
      toast.success("Question added!");
      setImageUrl(""); // Reset for next question
      setOpen(false);
    } catch (error) {
      toast.error("Failed to add question");
    } finally {
      setLoading(false);
    }
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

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
          <DialogDescription>
            Fill in the details below to add a new multiple-choice question to this test.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="text" className="font-bold">Question Text</Label>
            <Textarea id="text" name="text" placeholder="Enter the question text..." className="rounded-xl min-h-[100px]" required />
          </div>

          <div className="space-y-2 p-4 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
            <Label className="font-bold flex items-center gap-2 mb-2">
              <ImagePlus className="h-4 w-4 text-primary" />
              Diagram/Image (Optional)
            </Label>

            {isMounted && cloudName ? (
              <CldUploadWidget
                uploadPreset="gre_admin_uploads"
                onSuccess={(result: any) => {
                  setImageUrl(result.info.secure_url);
                  toast.success("Image uploaded!");
                }}
              >
                {({ open }) => (
                  <div className="flex items-center gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => open()}
                      className="bg-white rounded-lg font-bold text-xs h-9"
                    >
                      {imageUrl ? "Change Image" : "Upload Image"}
                    </Button>
                    {imageUrl && (
                      <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Ready
                      </span>
                    )}
                  </div>
                )}
              </CldUploadWidget>
            ) : (
              <div className="flex items-center gap-2 text-amber-600 text-[10px] font-bold">
                 <AlertTriangle className="h-3 w-3" />
                 {!cloudName ? "Cloudinary name missing" : "Loading..."}
              </div>
            )}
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
