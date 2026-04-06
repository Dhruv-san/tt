"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, Tag, Flag } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReviewToggle } from "./review-toggle";
import { QuestionForm } from "./question-form";
import { DeleteQuestionButton } from "./delete-question-button";
import { BulkImportDialog } from "./bulk-import-dialog";
import { BulkUpdateDialog } from "./bulk-update-dialog";
import { Tag as TagIcon, Flag as FlagIcon } from "lucide-react";

export function ManageQuestionsClient({ test, availableSubjects }: { test: any, availableSubjects: string[] }) {
  const [search, setSearch] = useState("");

  const filteredQuestions = test.questions.filter((q: any) =>
    q.text.toLowerCase().includes(search.toLowerCase()) ||
    (q.tagSerialNumber && q.tagSerialNumber.toLowerCase().includes(search.toLowerCase())) ||
    (q.subject && q.subject.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-10">
      {/* Actions Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-4 md:p-6 rounded-[2rem] shadow-sm border border-slate-50">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="Search by text or tag..."
            className="rounded-xl border-slate-100 pl-10 h-11 bg-slate-50/50 focus:ring-primary font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <BulkUpdateDialog testId={test.id} />
          <BulkImportDialog testId={test.id} />
          <QuestionForm testId={test.id} availableSubjects={availableSubjects} />
        </div>
      </div>

      {/* Table Section */}
      <div className="border-none shadow-2xl rounded-3xl md:rounded-[2.5rem] bg-white overflow-x-auto">
        <div className="min-w-[800px]">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="w-[80px] text-center font-black text-xs uppercase tracking-widest text-slate-400 py-6 pl-8">#</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6">Subject & Question</TableHead>
                <TableHead className="text-center font-black text-xs uppercase tracking-widest text-slate-400 py-6">Marks</TableHead>
                <TableHead className="text-right font-black text-xs uppercase tracking-widest text-slate-400 py-6 pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredQuestions.map((q: any, index: number) => (
                <TableRow
                  key={q.id}
                  className={`border-slate-50 transition-colors ${q.isAdminReviewed ? "bg-orange-50/30 hover:bg-orange-50/50" : "hover:bg-slate-50/50"}`}
                >
                  <TableCell className="text-center font-black text-slate-400 pl-8">
                    {index + 1}
                  </TableCell>
                  <TableCell className="max-w-[500px]">
                     <div className="flex items-center gap-2 mb-1.5">
                        {q.subject && q.subject !== "General" && q.subject !== "GENERAL" && (
                          <div className="px-2 py-0.5 rounded-md bg-slate-100 text-[9px] font-black text-slate-500 uppercase tracking-tighter">
                            {q.subject}
                          </div>
                        )}
                        {q.tagSerialNumber && (
                          <div className="px-2 py-0.5 rounded-md bg-primary/10 text-[9px] font-black text-primary uppercase tracking-tighter flex items-center gap-1">
                            <TagIcon className="h-2 w-2" /> {q.tagSerialNumber}
                          </div>
                        )}
                        {q.isAdminReviewed && (
                          <div className="text-[8px] font-black text-orange-600 uppercase tracking-widest flex items-center gap-1">
                            <FlagIcon className="h-2 w-2 fill-current" /> Personal Review
                          </div>
                        )}
                     </div>
                     <div className={`font-bold transition-colors ${q.isAdminReviewed ? "text-slate-900" : "text-slate-700"} truncate mb-1`}>
                       {q.text}
                     </div>
                     <div className="flex items-center gap-3">
                        {q.imageUrl && <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest italic flex items-center gap-1">• Has Diagram</div>}
                        {q.diagramSvg && <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest italic flex items-center gap-1">• SVG Diagram</div>}
                     </div>
                  </TableCell>
                  <TableCell className="text-center font-black text-primary font-mono">{q.marks}</TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex justify-end gap-2 items-center">
                      <ReviewToggle questionId={q.id} testId={test.id} initialStatus={q.isAdminReviewed} />
                      <QuestionForm testId={test.id} initialData={q} availableSubjects={availableSubjects} />
                      <DeleteQuestionButton questionId={q.id} testId={test.id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredQuestions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-24">
                     <div className="flex flex-col items-center">
                       <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-4">
                         {search ? "No questions match your search" : "No questions added yet"}
                       </p>
                       <p className="text-slate-300 text-[10px] font-medium max-w-xs mx-auto">
                         {search ? "Try a different search term or clear the filter." : "Use the 'Add Question' button above to populate your test paper."}
                       </p>
                     </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
