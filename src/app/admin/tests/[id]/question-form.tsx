"use client";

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
import { Plus, ImagePlus, CheckCircle, Pencil, X, Code, AlertCircle, Tag } from "lucide-react";
import { toast } from "sonner";
import { CldUploadWidget } from "next-cloudinary";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export const QuestionForm = ({
  testId,
  initialData,
  availableSubjects = ["General"]
}: {
  testId: string,
  initialData?: any,
  availableSubjects?: string[]
}) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string>(initialData?.imageUrl || "");
  const [diagramSvg, setDiagramSvg] = useState<string>(initialData?.diagramSvg || "");
  const [subject, setSubject] = useState<string>(initialData?.subject || availableSubjects[0] || "General");
  const [isCloudinaryReady, setIsCloudinaryReady] = useState(false);

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    // Default values if not in form
    if (!formData.get("topic")) formData.set("topic", initialData?.topic || "General");
    if (!formData.get("type")) formData.set("type", initialData?.type || "CONCEPTUAL");

        // Ensure all state-managed values are in FormData
    if (imageUrl) formData.set("imageUrl", imageUrl);
    if (diagramSvg) formData.set("diagramSvg", diagramSvg);
    formData.set("subject", subject);

    // Explicitly re-set options from formData to ensure order and presence
    const options = formData.getAll("options");
    if (options.length > 0) {
      formData.delete("options");
      options.forEach(opt => formData.append("options", opt as string));
    }



    try {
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
      toast.error("Something went wrong");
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
      <DialogContent className="max-w-[100vw] sm:max-w-5xl rounded-none sm:rounded-[2.5rem] overflow-y-auto max-h-[90vh] bg-white p-0">
        <DialogHeader className="p-4 sm:p-10 pb-4">
          <DialogTitle className="text-3xl font-black tracking-tight text-slate-800">{initialData ? "Edit Question" : "Add New Question"}</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">Configure diagrams and question text below.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-4 sm:p-10 pt-0 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2 space-y-2">
              <Label htmlFor="text" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Question Content</Label>
              <Textarea id="text" name="text" defaultValue={initialData?.text} placeholder="Enter the question text..." className="rounded-2xl min-h-[120px] border-slate-200 p-6 text-lg font-medium" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tagSerialNumber" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Tag Serial Number</Label>
              <div className="relative">
                <Input
                  id="tagSerialNumber"
                  name="tagSerialNumber"
                  defaultValue={initialData?.tagSerialNumber}
                  placeholder="e.g., T-101"
                  className="rounded-2xl h-full border-slate-200 p-6 font-bold pl-12"
                />
                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
              </div>
              <p className="text-[9px] text-slate-400 font-medium mt-1 ml-1">Unique identifier for this question's tag.</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="topic" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Topic/Subject Area</Label>
              <Input id="topic" name="topic" defaultValue={initialData?.topic || "General"} className="rounded-2xl h-14 border-slate-200 p-6 font-bold" />
              <Label htmlFor="type" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1 block mt-4">Analysis Type</Label>
              <Select name="type" defaultValue={initialData?.type || "CONCEPTUAL"}>
                <SelectTrigger className="rounded-2xl h-14 border-slate-200 font-black">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="CONCEPTUAL">Conceptual</SelectItem>
                  <SelectItem value="CALCULATION">Calculation</SelectItem>
                  <SelectItem value="WORD">Word</SelectItem>
                  <SelectItem value="TRAP">Trap</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Diagram Integration</Label>
              {!cloudName && (
                <Badge variant="destructive" className="text-[8px] flex items-center gap-1 bg-rose-50 text-rose-600 border-none px-2 py-1">
                  <AlertCircle className="h-3 w-3" /> Cloud Config Missing
                </Badge>
              )}
            </div>
            <Tabs defaultValue={diagramSvg ? "svg" : "upload"} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-100 rounded-xl p-1 mb-6">
                <TabsTrigger value="upload" className="rounded-lg font-black text-[10px] uppercase tracking-wider py-3"><ImagePlus className="h-4 w-4 mr-2" /> Image Upload</TabsTrigger>
                <TabsTrigger value="svg" className="rounded-lg font-black text-[10px] uppercase tracking-wider py-3"><Code className="h-4 w-4 mr-2" /> SVG Code</TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="mt-0">
                <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="flex flex-wrap items-center gap-4">
                    {!isCloudinaryReady ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCloudinaryReady(true)}
                        className="bg-white rounded-xl font-black text-[10px] uppercase tracking-widest h-12 px-6"
                      >
                        {imageUrl ? "Change Image" : "Choose Diagram"}
                      </Button>
                    ) : (
                    <CldUploadWidget
                      uploadPreset="gre_admin_uploads"
                      onSuccess={(result: any) => {
                        if (result.event === "success") {
                          setImageUrl((result.info as any).secure_url);
                          toast.success("Image uploaded successfully!");
                        }
                      }}
                      onError={(error: any) => {
                        toast.error("Upload failed. Check console for details.");
                      }}
                    >
                      {({ open }) => (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => open()}
                          className="bg-white rounded-xl font-black text-[10px] uppercase tracking-widest h-12 px-6"
                        >
                          {imageUrl ? "Change Image" : "Choose Diagram"}
                        </Button>
                      )}
                    </CldUploadWidget>
                    )}

                    {imageUrl && (
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-4 py-2 rounded-xl">
                          <CheckCircle className="h-4 w-4" /> Ready
                        </span>
                        <Button type="button" variant="ghost" size="icon" className="h-10 w-10 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl" onClick={() => setImageUrl("")}><X className="h-4 w-4" /></Button>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="svg" className="mt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Paste SVG Code</Label>
                    <Textarea
                      value={diagramSvg}
                      onChange={(e) => setDiagramSvg(e.target.value)}
                      placeholder="<svg ...>...</svg>"
                      className="min-h-[200px] font-mono text-sm rounded-2xl border-slate-200 p-4"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">SVG Preview</Label>
                    <div className="min-h-[200px] flex items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
                      {diagramSvg ? (
                        <div
                          className="max-w-full max-h-full [&_svg]:max-w-full [&_svg]:h-auto"
                          dangerouslySetInnerHTML={{ __html: diagramSvg }}
                        />
                      ) : (
                        <p className="text-slate-300 text-xs font-bold uppercase tracking-widest">No SVG Input</p>
                      )}
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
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
                    <Label htmlFor="marks" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Question Marks</Label>
                    <Input id="marks" name="marks" type="number" defaultValue={initialData?.marks || 1} className="rounded-2xl h-14 border-slate-200 font-black" required />
                  </div>
               </div>

               <div className="space-y-2">
                <Label htmlFor="explanation" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Step-by-Step Explanation</Label>
                <Textarea id="explanation" name="explanation" defaultValue={initialData?.explanation} placeholder="Why is this correct?" className="rounded-2xl min-h-[140px] border-slate-200 p-6" />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-8 border-t border-slate-50 p-4 sm:p-10">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl font-black uppercase tracking-widest text-xs h-12 px-8">Discard</Button>
            <Button type="submit" disabled={loading} className="rounded-xl font-black uppercase tracking-widest text-xs h-12 px-10 shadow-xl shadow-primary/20">
              {loading ? "Processing..." : (initialData ? "Save Changes" : "Create Question")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
