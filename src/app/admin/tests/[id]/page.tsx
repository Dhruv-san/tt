export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { QuestionForm } from "./question-form";
import { DeleteQuestionButton } from "./delete-question-button";
import { BulkImportDialog } from "./bulk-import-dialog";
import { EditTestDialog } from "./edit-test-dialog";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ErrorState } from "@/components/error-state";
import { getSubjects } from "@/lib/actions/subject-actions";

export default async function ManageTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let test: any = null;
  let availableSubjects: string[] = [];
  try {
    test = await db.test.findUnique({
      where: { id },
      include: { questions: { orderBy: { createdAt: 'asc' } } },
    });

    const dbSubjects = await getSubjects();
    availableSubjects = dbSubjects.length > 0
      ? dbSubjects.map(s => s.name)
      : ["General", "Mathematics", "Science", "History", "Geography", "Polity", "Economics", "English", "Reasoning"];

  } catch (e) {
    return <div className="p-10"><ErrorState title="Admin DB Error" message="Could not load test management data." /></div>;
  }

  if (!test) notFound();

  const cat = EXAM_CATEGORIES[test.category as keyof typeof EXAM_CATEGORIES] || {
    name: test.category === "SUBJECT" ? (test.subject || "Subject Practice") : test.category,
    accent: "text-slate-600",
    bg: "bg-slate-50"
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" asChild className="-ml-4 text-slate-400 font-bold hover:text-primary">
          <Link href="/admin"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
        </Button>
        <EditTestDialog test={test} />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className={`font-black text-[10px] uppercase tracking-widest ${cat.accent} ${cat.bg} border-none`}>
              {cat.name}
            </Badge>
            <Badge className="font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500 border-none">
              {test.type.replace("_", " ")}
            </Badge>
            {test.subject && (
              <Badge className="font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border-none">
                {test.subject}
              </Badge>
            )}
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800">{test.title}</h1>
          <p className="text-slate-400 font-medium mt-1">{test.duration} Minutes • {test.totalMarks} Total Marks</p>
        </div>
        <div className="flex items-center gap-3">
          <BulkImportDialog testId={test.id} />
          <QuestionForm testId={test.id} availableSubjects={availableSubjects} />
        </div>
      </div>

      <div className="border-none shadow-2xl rounded-[2rem] bg-white overflow-x-auto">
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
              {test.questions.map((q: any, index: number) => (
                <TableRow key={q.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <TableCell className="text-center font-black text-slate-400 pl-8">{index + 1}</TableCell>
                  <TableCell className="max-w-[500px]">
                     <div className="flex items-center gap-2 mb-1">
                        <div className="px-2 py-0.5 rounded-md bg-slate-100 text-[9px] font-black text-slate-500 uppercase tracking-tighter">
                          {q.subject}
                        </div>
                     </div>
                     <div className="font-bold text-slate-700 truncate">{q.text}</div>
                     {q.imageUrl && <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-1 italic flex items-center gap-1">• Has Diagram</div>}
                  </TableCell>
                  <TableCell className="text-center font-black text-primary font-mono">{q.marks}</TableCell>
                  <TableCell className="text-right pr-8">
                    <div className="flex justify-end gap-2 items-center"><QuestionForm testId={test.id} initialData={q} availableSubjects={availableSubjects} /><DeleteQuestionButton questionId={q.id} testId={test.id} /></div>
                  </TableCell>
                </TableRow>
              ))}
              {test.questions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-24">
                     <div className="flex flex-col items-center">
                       <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-4">No questions added yet</p>
                       <p className="text-slate-300 text-[10px] font-medium max-w-xs mx-auto">Use the 'Add Question' button above to populate your test paper.</p>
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
