"use client";

import { deleteExam } from "@/lib/actions/exam-actions";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeleteExamButton({ id, name }: { id: string; name: string }) {
  async function handleDelete() {
    try {
      await deleteExam(id);
      toast.success("Exam deleted successfully");
    } catch (error) {
      toast.error("Failed to delete exam");
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full">
          <Trash2 className="h-5 w-5" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent className="rounded-[2rem] border-none shadow-2xl p-8 bg-white">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-2xl font-black tracking-tight text-slate-900">Are you sure?</AlertDialogTitle>
          <AlertDialogDescription className="text-slate-500 font-medium mt-2">
            This will permanently delete the exam <strong>{name}</strong> and all associated data. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-8 gap-4">
          <AlertDialogCancel className="rounded-xl h-12 font-bold border-slate-200">Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete} className="rounded-xl h-12 font-bold bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/20">
            Delete Exam
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
