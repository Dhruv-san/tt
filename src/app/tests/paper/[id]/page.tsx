import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { ChevronLeft, Play, Clock, Award, FileText, Info } from "lucide-react";
import { ErrorState } from "@/components/error-state";


export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const test = await db.test.findUnique({ where: { id } });
  if (!test) return { title: 'Test Not Found' };

  return {
    title: `${test.title} - Full Mock Test | EXAMREADY`,
    description: `Take the ${test.title}. Duration: ${test.duration} mins, Total Marks: ${test.totalMarks}. Practice in a real exam environment.`,
  };
}

export default async function TestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let test: any = null;
  try {
    test = await db.test.findUnique({
      where: { id },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Database Error" message="Could not fetch test details." /></div>;
  }

  if (!test) notFound();

  const cat = EXAM_CATEGORIES[test.category] || {
    name: test.category || test.subject,
    color: "from-slate-600 to-slate-700",
    icon: FileText,
    accent: "text-slate-600",
    bg: "bg-slate-50"
  };
  const Icon = cat.icon;

  return (
    <div className="min-h-screen gradient-bg py-16 px-4">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" asChild className="mb-10 -ml-4 text-slate-400 font-bold hover:text-primary uppercase tracking-widest text-xs">
          <Link href="/tests"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Library</Link>
        </Button>

        <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/90 backdrop-blur-md">
          <div className={`h-4 w-full bg-gradient-to-r ${cat.color}`} />
          <div className="p-10 md:p-16">
            <div className="flex flex-col md:flex-row gap-12 items-start">
              <div className={`w-28 h-28 rounded-[2.5rem] ${cat.bg} ${cat.accent} flex items-center justify-center shadow-2xl shrink-0 rotate-3`}>
                <Icon className="h-14 w-14" />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <Badge variant="outline" className={`font-black text-[10px] uppercase tracking-widest ${cat.accent} ${cat.bg} border-none px-4 py-1.5 rounded-full`}>
                    {cat.name}
                  </Badge>
                  <Badge className="font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-400 border-none px-4 py-1.5 rounded-full">
                    {test.type.replace("_", " ")}
                  </Badge>
                </div>

                <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight mb-4 leading-none">{test.title}</h1>
                <p className="text-slate-500 text-lg font-medium leading-relaxed mb-8">{test.description || "Take this comprehensive mock test to evaluate your preparation level and compete with thousands of other aspirants."}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                   <div className="p-4 bg-slate-50 rounded-2xl text-center">
                      <Clock className="h-5 w-5 text-primary mx-auto mb-2" />
                      <div className="text-lg font-black text-slate-800 leading-none">{test.duration}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Minutes</div>
                   </div>
                   <div className="p-4 bg-slate-50 rounded-2xl text-center">
                      <FileText className="h-5 w-5 text-primary mx-auto mb-2" />
                      <div className="text-lg font-black text-slate-800 leading-none">{test._count.questions}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Questions</div>
                   </div>
                   <div className="p-4 bg-slate-50 rounded-2xl text-center">
                      <Award className="h-5 w-5 text-primary mx-auto mb-2" />
                      <div className="text-lg font-black text-slate-800 leading-none">{test.totalMarks}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Total Marks</div>
                   </div>
                   <div className="p-4 bg-slate-50 rounded-2xl text-center">
                      <Info className="h-5 w-5 text-primary mx-auto mb-2" />
                      <div className="text-lg font-black text-slate-800 leading-none">MCQ</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Format</div>
                   </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="h-16 px-10 rounded-2xl font-black text-xl shadow-2xl shadow-primary/30 flex-1" asChild>
                    <Link href={`/tests/paper/${test.id}/start`}>
                      <Play className="mr-2 h-6 w-6 fill-current" /> Start Examination
                    </Link>
                  </Button>
                  {test.pdfUrl && (
                    <Button variant="outline" size="lg" className="h-16 px-10 rounded-2xl font-black text-xl border-2 flex-1" asChild>
                       <a href={test.pdfUrl} target="_blank" rel="noopener noreferrer">
                         Download PDF
                       </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 p-8 px-10 md:px-16 flex items-center gap-4 text-slate-400">
             <Info className="h-5 w-5 shrink-0" />
             <p className="text-xs font-bold leading-relaxed">
               By starting this test, you agree to the examination rules. The timer will start immediately and cannot be paused. Ensure you have a stable internet connection.
             </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
