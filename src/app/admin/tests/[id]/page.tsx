export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EditTestDialog } from "./edit-test-dialog";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { ChevronLeft, Flag } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import { getSubjects } from "@/lib/actions/subject-actions";

// Client component for layout and search
import { ManageQuestionsClient } from "./manage-questions-client";

export default async function ManageTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let test: any = null;
  let availableSubjects: string[] = [];
  try {
    const rawTest = await db.test.findUnique({
      where: { id },
      include: { questions: { orderBy: { createdAt: 'asc' } } },
    });

    if (rawTest) {
      test = JSON.parse(JSON.stringify(rawTest));
    }

    const dbSubjects = await getSubjects();
    availableSubjects = dbSubjects.length > 0
      ? dbSubjects.map((s: any) => s.name)
      : ["General", "Mathematics", "Science", "History", "Geography", "Polity", "Economics", "English", "Reasoning"];

  } catch (e) {
    console.error("Admin DB Error:", e);
    return (
      <div className="container mx-auto py-20 px-4">
        <ErrorState title="Management Data Error" message="Failed to load examination data from the vault. Please check your database connection." />
      </div>
    );
  }

  if (!test) notFound();

  const reviewCount = test.questions.filter((q: any) => q.isAdminReviewed).length;

  const cat = EXAM_CATEGORIES[test.category as keyof typeof EXAM_CATEGORIES] || {
    name: test.category === "SUBJECT" ? (test.subject || "Subject Practice") : test.category,
    accent: "text-slate-600",
    bg: "bg-slate-50"
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" asChild className="-ml-4 text-slate-400 font-bold hover:text-primary transition-all">
          <Link href="/admin"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
        </Button>
        <div className="flex items-center gap-3">
          {reviewCount > 0 && (
            <Badge className="bg-orange-50 text-orange-600 border-orange-100 font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl">
              <Flag className="h-3 w-3 mr-2 fill-current" /> {reviewCount} For Review
            </Badge>
          )}
          <EditTestDialog test={test} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-10 gap-8">
        <div>
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <Badge variant="outline" className={`font-black text-[10px] uppercase tracking-widest ${cat.accent} ${cat.bg} border-none px-3 py-1`}>
              {cat.name}
            </Badge>
            <Badge className="font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500 border-none px-3 py-1">
              {test.type.replace("_", " ")}
            </Badge>
            {test.subject && (
              <Badge className="font-black text-[10px] uppercase tracking-widest bg-primary/10 text-primary border-none px-3 py-1">
                {test.subject}
              </Badge>
            )}
            {test.hasNegativeMarking && (
              <Badge className="font-black text-[10px] uppercase tracking-widest bg-rose-50 text-rose-600 border-none px-3 py-1">
                Penalty: {test.negativeMarkingValue}
              </Badge>
            )}
          </div>
          {(db as any)._isMock && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-700">
              <Zap className="h-5 w-5 fill-current" />
              <p className="text-xs font-bold uppercase tracking-tight">Viewing in Mock Mode - Database connection missing</p>
            </div>
          )}
          <h1 className="text-4xl font-black tracking-tight text-slate-800 leading-tight">{test.title}</h1>
          <p className="text-slate-400 font-medium mt-1">{test.duration} Minutes • {test.totalMarks} Total Marks</p>
        </div>

        {/* ManageQuestionsClient will now handle the actions bar with search */}
        <div className="w-full lg:w-auto">
          <ManageQuestionsClient test={test} availableSubjects={availableSubjects} />
        </div>
      </div>
    </div>
  );
}
