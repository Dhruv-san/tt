"use client";
export const dynamic = "force-dynamic";

import { createTest } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { FileUp, CheckCircle, GraduationCap, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getSubjects } from "@/lib/actions/subject-actions";
import { getExams } from "@/lib/actions/exam-actions";

declare global {
  interface Window {
    cloudinary: any;
  }
}

type TestType = "MOCK_TEST" | "PYQ" | "SUBJECT_PRACTICE" | "LIVE_TEST";

export default function NewTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>("");
  const [testType, setTestType] = useState<TestType>("MOCK_TEST");
  const [hasNegativeMarking, setHasNegativeMarking] = useState(false);

  const [subjects, setSubjects] = useState<{name: string, id: string}[]>([]);
  const [exams, setExams] = useState<{name: string, id: string, slug: string}[]>([]);

  useEffect(() => {
    getSubjects().then(setSubjects);
    getExams().then(setExams);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    if (pdfUrl) {
      formData.set("pdfUrl", pdfUrl);
    }

    // Checkbox doesn't always send 'on' if not checked, so we handle it manually
    if (hasNegativeMarking) {
      formData.set("hasNegativeMarking", "on");
    } else {
      formData.delete("hasNegativeMarking");
    }

    try {
      const test = await createTest(formData);
      toast.success("Test created!");
      router.push(`/admin/tests/${test.id}`);
    } catch (error) {
      console.error("Test Action Error:", error);
      toast.error("Failed to create test");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto py-10 max-w-2xl px-4">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
          <GraduationCap className="h-6 w-6" />
        </div>
        <h1 className="text-4xl font-black tracking-tight text-slate-900">Create New Test</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Test Title</Label>
            <Input id="title" name="title" placeholder="e.g., SSC CGL Full Length Mock 01" className="rounded-xl h-12 border-slate-200 focus:ring-primary" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Description</Label>
            <Textarea id="description" name="description" placeholder="Briefly describe what this test covers..." className="rounded-xl border-slate-200 focus:ring-primary min-h-[100px]" />
          </div>
        </div>

        <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 group hover:bg-slate-100 transition-colors">
          <Label className="font-bold flex items-center gap-2 mb-3 text-slate-700">
            <FileUp className="h-5 w-5 text-primary" />
            Full Test PDF (Optional)
          </Label>
          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleUpload}
              className="bg-white rounded-xl font-bold h-12 px-6 border-slate-200 hover:border-primary transition-all"
            >
              {pdfUrl ? "Change PDF File" : "Choose PDF File"}
            </Button>
            {pdfUrl && (
              <div className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-left-2">
                <CheckCircle className="h-4 w-4" /> PDF READY
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100">
          <div className="space-y-2">
            <Label className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Test Type</Label>
            <Select name="type" value={testType} onValueChange={(v) => setTestType(v as TestType)}>
              <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-none shadow-2xl">
                <SelectItem value="MOCK_TEST">Mock Test</SelectItem>
                <SelectItem value="PYQ">Previous Year Paper</SelectItem>
                <SelectItem value="SUBJECT_PRACTICE">Subject Practice</SelectItem>
                <SelectItem value="LIVE_TEST">Live Test</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2" key={testType}>
            <Label className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">
              {testType === "SUBJECT_PRACTICE" ? "Select Subject" : "Select Competitive Exam"}
            </Label>
            {testType === "SUBJECT_PRACTICE" ? (
              <>
                <Select name="subject" required>
                  <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                    <SelectValue placeholder="Choose Subject" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-none shadow-2xl">
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                    ))}
                    {subjects.length === 0 && <SelectItem value="General" disabled>No subjects found</SelectItem>}
                  </SelectContent>
                </Select>
                <input type="hidden" name="category" value="SUBJECT" />
              </>
            ) : (
              <Select name="category" required>
                <SelectTrigger className="rounded-xl h-12 bg-white border-slate-200">
                  <SelectValue placeholder="Choose Exam" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {exams.map(e => (
                    <SelectItem key={e.id} value={e.slug}>{e.name}</SelectItem>
                  ))}
                  {exams.length === 0 && <SelectItem value="OTHERS" disabled>No exams found</SelectItem>}
                </SelectContent>
              </Select>
            )}
          </div>

          {testType === "PYQ" && (
            <div className="space-y-2 animate-in fade-in zoom-in-95">
              <Label htmlFor="year" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Exam Year</Label>
              <Input id="year" name="year" type="number" placeholder="e.g., 2024" className="rounded-xl h-12 bg-white border-slate-200" required />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="duration" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Duration (Mins)</Label>
            <Input id="duration" name="duration" type="number" defaultValue="60" className="rounded-xl h-12 bg-white border-slate-200" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="totalMarks" className="text-sm font-bold text-slate-700 uppercase tracking-wider ml-1">Total Marks</Label>
            <Input id="totalMarks" name="totalMarks" type="number" defaultValue="100" className="rounded-xl h-12 bg-white border-slate-200" required />
          </div>
        </div>

        <div className="p-8 bg-primary/5 rounded-[2rem] border border-primary/10 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Checkbox
                id="hasNegativeMarking"
                checked={hasNegativeMarking}
                onCheckedChange={(checked) => setHasNegativeMarking(!!checked)}
              />
              <Label htmlFor="hasNegativeMarking" className="font-black text-slate-700 uppercase tracking-widest text-xs cursor-pointer">Enable Negative Marking</Label>
            </div>
            {hasNegativeMarking && (
               <Badge className="bg-primary text-white border-none text-[10px] font-black tracking-widest">ACTIVE</Badge>
            )}
          </div>

          {hasNegativeMarking && (
            <div className="space-y-4 animate-in slide-in-from-top-4 duration-300">
               <div className="space-y-2">
                  <Label htmlFor="negativeMarkingValue" className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Penalty Per Wrong Answer</Label>
                  <div className="relative">
                    <Input
                      id="negativeMarkingValue"
                      name="negativeMarkingValue"
                      type="number"
                      step="0.01"
                      defaultValue="0.25"
                      className="rounded-xl h-12 bg-white border-slate-200 font-bold pl-10"
                    />
                    <AlertCircle className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-primary opacity-30" />
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 ml-1 italic">This value will be deducted from the total score for each incorrect answer.</p>
               </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="ghost" onClick={() => router.back()} className="rounded-xl font-bold h-12 px-6">Cancel</Button>
          <Button type="submit" disabled={loading} className="rounded-xl font-bold h-12 px-10 shadow-xl shadow-primary/20">
            {loading ? "Creating Vault..." : "Create Test Vault"}
          </Button>
        </div>
      </form>
    </div>
  );

  function handleUpload() {
    if (!window.cloudinary) {
      toast.error("Cloudinary widget not loaded yet. Please refresh.");
      return;
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    if (!cloudName) {
      toast.error("Cloudinary Cloud Name missing!");
      return;
    }

    window.cloudinary.openUploadWidget(
      {
        cloudName: cloudName,
        uploadPreset: "gre_admin_uploads",
        sources: ["local", "url", "google_drive"],
        multiple: false,
        resourceType: "auto",
        clientAllowedFormats: ["pdf"]
      },
      (error: any, result: any) => {
        if (!error && result && result.event === "success") {
          setPdfUrl(result.info.secure_url);
          toast.success("PDF uploaded successfully!");
        }
      }
    );
  }
}
