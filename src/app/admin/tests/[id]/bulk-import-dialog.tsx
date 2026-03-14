"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { FileDown, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { bulkAddQuestions } from "@/lib/actions/test-actions";

export const BulkImportDialog = ({ testId }: { testId: string }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState("");
  const [errors, setErrors] = useState<number[]>([]);

  async function handleImport() {
    if (!data.trim()) {
      toast.error("Please enter some data");
      return;
    }

    setLoading(true);
    setErrors([]);

    const lines = data.split("\n");
    const parsedQuestions: any[] = [];
    const lineErrors: number[] = [];

    lines.forEach((line, index) => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return;

      const parts = trimmedLine.split("|");
      // Format: Question | Opt A | Opt B | Opt C | Opt D | Correct Index | Marks | Tag Serial
      if (parts.length < 7) {
        lineErrors.push(index + 1);
        return;
      }

      const [text, optA, optB, optC, optD, correctIdx, marks, tagSerial] = parts;

      parsedQuestions.push({
        text,
        options: [optA, optB, optC, optD],
        correctOption: parseInt(correctIdx),
        marks: parseInt(marks),
        tagSerialNumber: tagSerial?.trim() || null,
        subject: "General",
      });
    });

    if (lineErrors.length > 0) {
      setErrors(lineErrors);
      toast.error(`Found errors in ${lineErrors.length} lines`);
      setLoading(false);
      return;
    }

    if (parsedQuestions.length === 0) {
      toast.error("No valid questions found");
      setLoading(false);
      return;
    }

    try {
      await bulkAddQuestions(testId, parsedQuestions);
      toast.success(`Successfully imported ${parsedQuestions.length} questions!`);
      setOpen(false);
      setData("");
    } catch (error) {
      toast.error("Failed to import questions");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-xl font-bold border-2 border-slate-100 hover:bg-slate-50">
          <FileDown className="h-4 w-4 mr-2" /> Bulk Import
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl rounded-[2.5rem] bg-white p-10">
        <DialogHeader>
          <DialogTitle className="text-3xl font-black tracking-tight text-slate-800">Bulk Question Import</DialogTitle>
          <DialogDescription className="text-slate-500 font-medium">
            Paste your questions line-by-line. Each line must have parts separated by a pipe (|).
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-6">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-2">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Format Guide</h4>
            <p className="text-xs font-bold text-slate-600">Question | Opt A | Opt B | Opt C | Opt D | Correct Index (0-3) | Marks | Tag Serial (Optional)</p>
          </div>

          <Textarea
            placeholder="What is the capital of France?|Berlin|London|Paris|Madrid|2|1|GEO-01"
            className="min-h-[300px] rounded-2xl border-slate-200 focus:ring-primary font-mono text-sm p-6"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />

          {errors.length > 0 && (
            <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-black text-rose-700 uppercase tracking-wider mb-1">Parsing Errors Found</p>
                <p className="text-xs font-bold text-rose-600/80">Check line numbers: {errors.join(", ")}</p>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Button variant="ghost" className="rounded-xl font-bold" onClick={() => setOpen(false)}>Cancel</Button>
            <Button
              className="rounded-xl font-bold px-8 shadow-xl shadow-primary/20"
              onClick={handleImport}
              disabled={loading}
            >
              {loading ? "Importing..." : "Start Bulk Import"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
