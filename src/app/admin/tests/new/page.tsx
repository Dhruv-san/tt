"use client";
export const dynamic = "force-dynamic";

import { createTest } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { FileUp, CheckCircle } from "lucide-react";
import { ExamCategory } from "@prisma/client";

declare global {
  interface Window {
    cloudinary: any;
  }
}

export default function NewTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string>("");

  const handleUpload = () => {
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
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    if (pdfUrl) {
      formData.append("pdfUrl", pdfUrl);
    }

    try {
      const test = await createTest(formData);
      toast.success("Test created!");
      router.push(`/admin/tests/${test.id}`);
    } catch (error) {
      toast.error("Failed to create test");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto py-10 max-w-2xl px-4">
      <h1 className="text-3xl font-bold mb-8 tracking-tight">Create New Test</h1>
      <form onSubmit={handleSubmit} className="space-y-6 border p-8 rounded-[2rem] bg-white shadow-xl">
        <div className="space-y-2">
          <Label htmlFor="title" className="font-bold">Test Title</Label>
          <Input id="title" name="title" placeholder="SSC CGL Mock Test 1" className="rounded-xl" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="font-bold">Description</Label>
          <Textarea id="description" name="description" placeholder="Full length mock test for SSC CGL" className="rounded-xl" />
        </div>

        <div className="space-y-2 p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
          <Label className="font-bold flex items-center gap-2 mb-2">
            <FileUp className="h-4 w-4 text-primary" />
            Full Test PDF (Optional)
          </Label>

          <div className="flex items-center gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleUpload}
              className="bg-white rounded-xl font-bold"
            >
              {pdfUrl ? "Change PDF" : "Upload PDF"}
            </Button>
            {pdfUrl && (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> Ready
              </span>
            )}
          </div>

          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
            Direct Cloud Upload
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject" className="font-bold">Subject (For Practice Tests)</Label>
          <Select name="subject">
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Select Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="General">General</SelectItem>
              <SelectItem value="Mathematics">Mathematics</SelectItem>
              <SelectItem value="Science">Science</SelectItem>
              <SelectItem value="History">History</SelectItem>
              <SelectItem value="Geography">Geography</SelectItem>
              <SelectItem value="Polity">Polity</SelectItem>
              <SelectItem value="Economics">Economics</SelectItem>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Reasoning">Reasoning</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category" className="font-bold">Category</Label>
            <Select name="category" defaultValue="SSC">
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ExamCategory.UPSC}>UPSC CSE</SelectItem>
                <SelectItem value={ExamCategory.SSC}>SSC CGL</SelectItem>
                <SelectItem value={ExamCategory.SSC_CHSL}>SSC CHSL</SelectItem>
                <SelectItem value={ExamCategory.MTS}>SSC MTS</SelectItem>
                <SelectItem value={ExamCategory.JEE}>JEE Mains</SelectItem>
                <SelectItem value={ExamCategory.OTHERS}>Others</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="type" className="font-bold">Test Type</Label>
            <Select name="type" defaultValue="MOCK_TEST">
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="LIVE_TEST">Live Test</SelectItem>
                <SelectItem value="MOCK_TEST">Mock Test</SelectItem>
                <SelectItem value="PYQ">Previous Year Paper</SelectItem>
                <SelectItem value="SUBJECT_PRACTICE">Subject Practice</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="subject" className="font-bold">Subject (For Practice Tests)</Label>
          <Select name="subject">
            <SelectTrigger className="rounded-xl">
              <SelectValue placeholder="Select Subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="General">General</SelectItem>
              <SelectItem value="Mathematics">Mathematics</SelectItem>
              <SelectItem value="Science">Science</SelectItem>
              <SelectItem value="History">History</SelectItem>
              <SelectItem value="Geography">Geography</SelectItem>
              <SelectItem value="Polity">Polity</SelectItem>
              <SelectItem value="Economics">Economics</SelectItem>
              <SelectItem value="English">English</SelectItem>
              <SelectItem value="Reasoning">Reasoning</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="duration" className="font-bold">Duration (Minutes)</Label>
            <Input id="duration" name="duration" type="number" defaultValue="60" className="rounded-xl" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="totalMarks" className="font-bold">Total Marks</Label>
            <Input id="totalMarks" name="totalMarks" type="number" defaultValue="100" className="rounded-xl" required />
          </div>
        </div>
        <div className="flex justify-end space-x-4 pt-4">
          <Button type="button" variant="outline" onClick={() => router.back()} className="rounded-xl font-bold">Cancel</Button>
          <Button type="submit" disabled={loading} className="rounded-xl font-bold px-8 shadow-lg shadow-primary/20">
            {loading ? "Creating..." : "Create Test"}
          </Button>
        </div>
      </form>
    </div>
  );
}
