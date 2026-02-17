"use client";

import { createTest } from "@/lib/actions/test-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FileUp } from "lucide-react";

export default function NewTestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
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
          <Label htmlFor="pdf" className="font-bold flex items-center gap-2 mb-2">
            <FileUp className="h-4 w-4 text-primary" />
            Full Test PDF (Optional)
          </Label>
          <Input id="pdf" name="pdf" type="file" accept="application/pdf" className="bg-white rounded-lg" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">Stored on Backblaze B2</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category" className="font-bold">Category</Label>
            <Select name="category" defaultValue="SSC">
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="UPSC">UPSC</SelectItem>
                <SelectItem value="SSC">SSC</SelectItem>
                <SelectItem value="SSC_CHSL">SSC CHSL</SelectItem>
                <SelectItem value="MTS">MTS</SelectItem>
                <SelectItem value="JEE">JEE</SelectItem>
                <SelectItem value="OTHERS">Others</SelectItem>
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
