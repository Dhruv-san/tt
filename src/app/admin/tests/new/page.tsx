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
      <h1 className="text-3xl font-bold mb-8">Create New Test</h1>
      <form onSubmit={handleSubmit} className="space-y-6 border p-6 rounded-lg">
        <div className="space-y-2">
          <Label htmlFor="title">Test Title</Label>
          <Input id="title" name="title" placeholder="SSC CGL Mock Test 1" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" placeholder="Full length mock test for SSC CGL" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select name="category" defaultValue="SSC">
              <SelectTrigger>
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
            <Label htmlFor="type">Test Type</Label>
            <Select name="type" defaultValue="MOCK_TEST">
              <SelectTrigger>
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
            <Label htmlFor="duration">Duration (Minutes)</Label>
            <Input id="duration" name="duration" type="number" defaultValue="60" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="totalMarks">Total Marks</Label>
            <Input id="totalMarks" name="totalMarks" type="number" defaultValue="100" required />
          </div>
        </div>
        <div className="flex justify-end space-x-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? "Creating..." : "Create Test"}</Button>
        </div>
      </form>
    </div>
  );
}
