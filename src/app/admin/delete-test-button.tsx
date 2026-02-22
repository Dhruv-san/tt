"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteTest } from "@/lib/actions/test-actions";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteTestButton({ testId }: { testId: string }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTest(testId);
      toast.success("Test deleted successfully");
      setOpen(false);
    } catch (error) {
      toast.error("Failed to delete test");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-slate-400 hover:text-red-500 rounded-lg">
          <Trash2 className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[2rem]">
        <DialogHeader>
          <DialogTitle>Delete Test?</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this test? All associated questions and student attempts will be permanently removed.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-xl">Cancel</Button>
          <Button
            type="button"
            onClick={handleDelete}
            className="rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold"
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
