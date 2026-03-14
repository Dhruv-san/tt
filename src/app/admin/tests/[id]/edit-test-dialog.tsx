"use client";

import { useState, useEffect } from "react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Settings2, Loader2, CheckCircle, FileUp, X, AlertCircle } from "lucide-react";
import { updateTest } from "@/lib/actions/test-actions";
import { getSubjects } from "@/lib/actions/subject-actions";
import { getExams } from "@/lib/actions/exam-actions";
import { toast } from "sonner";
import { TestType } from "@prisma/client";
import { CldUploadWidget } from "next-cloudinary";

export function EditTestDialog({ test }: { test: any }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [testType, setTestType] = useState<TestType>(test.type);
  const [pdfUrl, setPdfUrl] = useState<string>(test.pdfUrl || "");
  const [hasNegativeMarking, setHasNegativeMarking] = useState(test.hasNegativeMarking || false);

  const [subjects, setSubjects] = useState<{name: string, id: string}[]>([]);
  const [exams, setExams] = useState<{name: string, id: string, slug: string}[]>([]);

  useEffect(() => {
    if (open) {
      getSubjects().then(setSubjects);
      getExams().then(setExams);
    }
  }, [open]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    if (pdfUrl) {
      formData.append("pdfUrl", pdfUrl);
    }

    if (hasNegativeMarking) {
      formData.set("hasNegativeMarking", "on");
    } else {
      formData.delete("hasNegativeMarking");
    }

    try {
      await updateTest(test.id, formData);
      toast.success("Test details updated successfully!");
      setOpen(false);
    } catch (error) {
      toast.error("Failed to update test details");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-xl font-bold h-11 border-2 border-slate-100 hover:border-primary/20 hover:bg-primary/5 text-slate-600 transition-all">
          <Settings2 className="h-4 w-4 mr-2 text-primary" /> Edit Conditions
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-[2rem] border-none shadow-2xl p-0">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-2xl font-black text-slate-900 flex items-center gap-3 uppercase tracking-tighter">
            <Settings2 className="h-6 w-6 text-primary" />
            Edit Test Details
          </DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            Update the title, category, duration and other settings for this test.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="p-8 pt-0 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Test Title</Label>
              <Input name="title" defaultValue={test.title} className="rounded-xl h-12 border-slate-100 font-bold" required />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Description</Label>
              <Textarea name="description" defaultValue={test.description || ""} className="rounded-xl border-slate-100 min-h-[80px]" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Test Type</Label>
              <Select name="type" value={testType} onValueChange={(v) => setTestType(v as TestType)}>
                <SelectTrigger className="rounded-xl h-12 bg-slate-50/50 border-slate-100">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="MOCK_TEST">Mock Test</SelectItem>
                  <SelectItem value="PYQ">Previous Year Paper</SelectItem>
                  <SelectItem value="SUBJECT_PRACTICE">Subject Practice</SelectItem>
                  <SelectItem value="LIVE_TEST">Live Test</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">
                {testType === "SUBJECT_PRACTICE" ? "Subject" : "Exam Category"}
              </Label>
              {testType === "SUBJECT_PRACTICE" ? (
                <>
                  <Select name="subject" defaultValue={test.subject || "General"}>
                    <SelectTrigger className="rounded-xl h-12 bg-slate-50/50 border-slate-100">
                      <SelectValue placeholder="Choose Subject" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {subjects.map(s => (
                        <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="category" value="SUBJECT" />
                </>
              ) : (
                <Select name="category" defaultValue={test.category}>
                  <SelectTrigger className="rounded-xl h-12 bg-slate-50/50 border-slate-100">
                    <SelectValue placeholder="Choose Exam" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {exams.map(e => (
                      <SelectItem key={e.id} value={e.slug}>{e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
             <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Duration (Min)</Label>
              <Input name="duration" type="number" defaultValue={test.duration} className="rounded-xl h-12 border-slate-100" required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Total Marks</Label>
              <Input name="totalMarks" type="number" defaultValue={test.totalMarks} className="rounded-xl h-12 border-slate-100" required />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Exam Year</Label>
              <Input name="year" type="number" defaultValue={test.year || ""} className="rounded-xl h-12 border-slate-100" />
            </div>
          </div>

          <div className="p-6 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="editHasNegativeMarking"
                  checked={hasNegativeMarking}
                  onCheckedChange={(checked) => setHasNegativeMarking(!!checked)}
                />
                <Label htmlFor="editHasNegativeMarking" className="font-black text-slate-700 uppercase tracking-widest text-xs cursor-pointer">Enable Negative Marking</Label>
              </div>
              {hasNegativeMarking && (
                 <Badge className="bg-primary text-white border-none text-[10px] font-black tracking-widest">ACTIVE</Badge>
              )}
            </div>

            {hasNegativeMarking && (
              <div className="space-y-2 animate-in slide-in-from-top-2">
                 <Label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Penalty Amount</Label>
                 <div className="relative">
                    <Input
                      name="negativeMarkingValue"
                      type="number"
                      step="0.01"
                      defaultValue={test.negativeMarkingValue || 0.25}
                      className="rounded-xl h-11 bg-white border-slate-200 font-bold pl-10"
                    />
                    <AlertCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary opacity-30" />
                 </div>
              </div>
            )}
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileUp className="h-4 w-4 text-primary" />
                <span className="text-sm font-bold text-slate-700">Test PDF</span>
              </div>

              <CldUploadWidget
                uploadPreset="gre_admin_uploads"
                onSuccess={(result: any) => {
                  setPdfUrl(result.info.secure_url);
                  toast.success("PDF updated!");
                }}
                options={{ clientAllowedFormats: ["pdf"], resourceType: "auto" }}
              >
                {({ open }) => (
                  <Button type="button" variant="ghost" size="sm" onClick={() => open()} className="text-xs font-black uppercase text-primary">
                    {pdfUrl ? "Replace PDF" : "Upload PDF"}
                  </Button>
                )}
              </CldUploadWidget>
            </div>
            {pdfUrl && (
              <div className="mt-2 flex items-center justify-between bg-emerald-50 p-2 rounded-lg">
                <div className="text-[10px] font-black text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle className="h-3 w-3" /> ATTACHED
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 text-red-400"
                  onClick={() => setPdfUrl("")}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-50">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl font-bold">Cancel</Button>
            <Button type="submit" disabled={loading} className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
              {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Updating...</> : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
