import type { Metadata } from "next";
export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { Clock, BookOpen, GraduationCap, ChevronLeft, Calendar } from "lucide-react";
import { TestType } from "@prisma/client";
import { ErrorState } from "@/components/error-state";
import { notFound } from "next/navigation";


export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const isHardcoded = Object.keys(EXAM_CATEGORIES).includes(category);
  let name = category;
  if (isHardcoded) {
    name = EXAM_CATEGORIES[category].name;
  } else {
    const dynamicExam = await db.exam.findFirst({ where: { slug: category } });
    if (dynamicExam) name = dynamicExam.name;
  }

  return {
    title: `${name} Mock Tests & PYQs - SCOREVAULT`,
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
    bg: "bg-primary/10",
    accent: "text-primary",
    color: "from-primary to-blue-600"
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
    return <div className="min-h-screen gradient-bg flex items-center justify-center p-10"><ErrorState title="Database Connection Error" /></div>;
  }

  // Group tests by year
  const testsByYear: Record<string, any[]> = {};
  tests.forEach(test => {
    const year = test.year ? test.year.toString() : "Special Tests";
    if (!testsByYear[year]) testsByYear[year] = [];
    testsByYear[year].push(test);
  });

  const years = Object.keys(testsByYear).sort((a, b) => b.localeCompare(a));

  return (
    <div className="min-h-screen gradient-bg py-16 px-6">
      <div className="container mx-auto max-w-6xl">
        <Link href="/tests" className="flex items-center gap-2 text-slate-400 font-bold hover:text-primary transition-colors mb-10 group">
          <ChevronLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> Back to Categories
        </Link>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 rounded-3xl ${cat.bg} ${cat.accent} flex items-center justify-center shadow-2xl`}>
              <Icon className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-5xl font-black text-slate-800 tracking-tighter uppercase">{cat.name} {type === 'PYQ' ? 'PYQs' : 'Tests'}</h1>
              <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">{cat.desc}</p>
            </div>
          </div>
          <Badge className="px-6 py-2 rounded-2xl bg-white text-slate-800 font-black shadow-xl border-none">
            {tests.length} AVAILABLE PAPERS
          </Badge>
        </div>

        {years.length > 0 ? (
          years.map(year => (
            <div key={year} className="mb-20">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 rounded-2xl bg-slate-800 text-white flex items-center justify-center shadow-lg">
                   <Calendar className="h-6 w-6" />
                </div>
                <h2 className="text-3xl font-black text-slate-800 tracking-tight">{year}</h2>
                <div className="h-0.5 flex-1 bg-slate-100 rounded-full" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {testsByYear[year].map((test) => (
                  <Card key={test.id} className="group border-none shadow-xl rounded-[3rem] overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white">
                    <div className={`h-2 w-full bg-gradient-to-r ${cat.color}`} />
                    <CardHeader className="p-10">
                      <div className="flex items-center justify-between mb-6">
                        <Badge variant="secondary" className="px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500 border-none">
                          {test.type.replace("_", " ")}
                        </Badge>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Clock className="h-3 w-3" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{test.duration} Min</span>
                        </div>
                      </div>

                      <CardTitle className="text-2xl font-black text-slate-800 mb-1 group-hover:text-primary transition-colors leading-tight">
                        {test.title}
                      </CardTitle>
                    </CardHeader>

                    <CardContent className="px-10 pb-6">
                       <div className="flex items-center gap-6 text-slate-400">
                          <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-800 font-black text-xs">Q</div>
                             <span className="text-xs font-bold">{test._count.questions} Items</span>
                          </div>
                          <div className="flex items-center gap-2">
                             <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-800 font-black text-xs">M</div>
                             <span className="text-xs font-bold">{test.totalMarks} Marks</span>
                          </div>
                       </div>
                    </CardContent>

                    <CardFooter className="px-10 pb-10">
                      <Button className="w-full h-14 rounded-2xl font-black text-lg shadow-lg shadow-primary/20 group-hover:translate-y-[-2px] transition-all" asChild>
                        <Link href={`/tests/paper/${test.id}`}>
                          Take Test
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            </div>
          ))
        ) : (
          <div className="py-32 text-center bg-white/40 backdrop-blur-sm rounded-[4rem] border-4 border-dashed border-white/60">
            <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <GraduationCap className="h-10 w-10 text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">No {type === 'PYQ' ? 'PYQs' : 'Mock Tests'} for {cat.name}</h3>
            <p className="text-slate-500 font-medium max-w-sm mx-auto">We are currently updating our database with the latest papers. Check back soon!</p>
          </div>
        )}
      </div>
    </div>
  );
}
