import type { Metadata } from "next";
export const revalidate = 3600;
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { Clock, BookOpen, GraduationCap, ChevronLeft, Calendar, FileText, Zap } from "lucide-react";
import { TestType } from "@prisma/client";
import { ErrorState } from "@/components/error-state";
import { notFound } from "next/navigation";


export async function generateMetadata({ params, searchParams }: { params: Promise<{ category: string }>, searchParams: Promise<{ type?: string }> }): Promise<Metadata> {
  const { category } = await params;
  const { type } = await searchParams;
  const isHardcoded = Object.keys(EXAM_CATEGORIES).includes(category);
  let name = category;
  if (isHardcoded) {
    name = EXAM_CATEGORIES[category].name;
  } else {
    const dynamicExam = await db.exam.findFirst({ where: { slug: category } });
    if (dynamicExam) name = dynamicExam.name;
  }

  return {
    title: `${name} ${type === 'PYQ' ? 'PYQs' : 'Mock Tests'} - SCOREVAULT`,
    description: `Practice ${name} competitive exam papers, mock tests, and previous year questions (PYQs) on SCOREVAULT.`,
  };
}

export default async function CategoryTestsPage({
  params,
  searchParams,
}: {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { category } = await params;
  const { type } = await searchParams;

  // Check both hardcoded and dynamic exams
  const isHardcoded = Object.keys(EXAM_CATEGORIES).includes(category);
  let dynamicExam = null;
  if (!isHardcoded) {
    dynamicExam = await db.exam.findFirst({ where: { slug: category } });
    if (!dynamicExam) notFound();
  }

  const cat = isHardcoded ? EXAM_CATEGORIES[category] : {
    name: dynamicExam.name,
    desc: dynamicExam.description,
    icon: GraduationCap,
    bg: "bg-emerald-100",
    accent: "text-emerald-600",
    color: "from-emerald-500 to-emerald-700"
  };
  const Icon = cat.icon;

  let tests: any[] = [];
  try {
    const whereClause: any = {
      category: category,
    };

    if (type) {
      whereClause.type = type as TestType;
    }

    const rawTests = await db.test.findMany({
      where: whereClause,
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: [
        { year: "desc" },
        { createdAt: "desc" }
      ],
    });
    // Serialize
    tests = JSON.parse(JSON.stringify(rawTests));
  } catch (e) {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-10"><ErrorState title="Database Connection Error" /></div>;
  }

  // Group tests by year
  const testsByYear: Record<string, any[]> = {};
  tests.forEach(test => {
    const year = test.year ? test.year.toString() : "Special Sets";
    if (!testsByYear[year]) testsByYear[year] = [];
    testsByYear[year].push(test);
  });

  const years = Object.keys(testsByYear).sort((a, b) => b.localeCompare(a));

  return (
    <div className="min-h-screen bg-slate-50/50 py-16 px-6">
      <div className="container mx-auto max-w-6xl">
        <Link href={type === 'PYQ' ? '/pyqs' : '/tests'} className="flex items-center gap-2 text-slate-400 font-black hover:text-emerald-600 transition-colors mb-10 group text-xs uppercase tracking-widest">
          <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to {type === 'PYQ' ? 'PYQ' : 'Mock'} Categories
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="flex items-center gap-8">
            <div className={`w-24 h-24 rounded-[2.5rem] bg-white text-emerald-600 flex items-center justify-center shadow-2xl border border-white/50`}>
              {type === 'PYQ' ? <FileText size={40} /> : <Zap size={40} className="fill-current" />}
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                 <Badge className="bg-emerald-100 text-emerald-700 font-black text-[10px] uppercase tracking-widest border-none px-3 py-1 rounded-lg">
                    {type === 'PYQ' ? 'Historical Papers' : 'Mock Simulation'}
                 </Badge>
              </div>
              <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter uppercase leading-none">{cat.name} {type === 'PYQ' ? 'PYQs' : 'Mocks'}</h1>
            </div>
          </div>
          <Badge className="px-8 py-3 rounded-2xl bg-slate-900 text-white font-black shadow-xl border-none text-xs uppercase tracking-widest">
            {tests.length} AVAILABLE
          </Badge>
        </div>

        {years.length > 0 ? (
          years.map(year => (
            <div key={year} className="mb-20">
              <div className="flex items-center gap-6 mb-10 px-4">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{year}</h2>
                <div className="h-0.5 flex-1 bg-slate-200/50 rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {testsByYear[year].map((test) => (
                  <Card key={test.id} className="group border-none shadow-xl rounded-[3.5rem] overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white p-2">
                    <div className="p-8">
                      <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 text-slate-400">
                          <Clock size={14} />
                          <span className="text-[10px] font-black uppercase tracking-widest">{test.duration} MIN</span>
                        </div>
                        <Badge variant="outline" className="px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest border-slate-100 text-slate-400">
                          {test.type.replace("_", " ")}
                        </Badge>
                      </div>

                      <CardTitle className="text-2xl font-black text-slate-900 mb-6 group-hover:text-emerald-600 transition-colors leading-tight uppercase tracking-tight">
                        {test.title}
                      </CardTitle>

                      <div className="grid grid-cols-2 gap-4 mb-10">
                        <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 text-center">
                           <div className="text-xl font-black text-slate-900">{test._count.questions}</div>
                           <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Questions</div>
                        </div>
                        <div className="p-4 rounded-3xl bg-slate-50 border border-slate-100 text-center">
                           <div className="text-xl font-black text-slate-900">{test.totalMarks}</div>
                           <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Marks</div>
                        </div>
                      </div>

                      <Button className="w-full h-16 rounded-[2rem] bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-xl shadow-emerald-500/20 active:scale-95 transition-all" asChild>
                        <Link href={`/tests/paper/${test.id}`}>
                          START SESSION
                        </Link>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 text-center bg-white shadow-2xl rounded-[4rem] border border-slate-100">
            <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8 border-2 border-dashed border-slate-200">
              <BookOpen size={40} className="text-slate-200" />
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-2 uppercase tracking-tight">Vault Entry Empty</h3>
            <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em] max-w-xs mx-auto">Sourcing authentic 2026 pattern papers for {cat.name}.</p>
          </div>
        )}
      </div>
    </div>
  );
}
