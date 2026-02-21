export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { Clock, BookOpen, GraduationCap } from "lucide-react";
import { ExamCategory, TestType } from "@prisma/client";
import { ErrorState } from "@/components/error-state";

export default async function TestsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; type?: string }>;
}) {
  const { category, type } = await searchParams;

  let tests: any[] = [];
  try {
    tests = await db.test.findMany({
      where: {
        ...(category && { category: category as ExamCategory }),
        ...(type && { type: type as TestType }),
      },
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Tests Unavailable" /></div>;
  }

  return (
    <div className="min-h-screen gradient-bg py-16 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-16 gap-8">
          <div>
            <h1 className="text-5xl md:text-6xl font-black text-slate-800 tracking-tighter uppercase mb-4">Exam Library</h1>
            <p className="text-slate-500 text-lg font-medium">Browse through our exhaustive collection of mock tests and previous year papers.</p>
          </div>
          <div className="flex flex-wrap gap-2 bg-white/50 backdrop-blur-md p-2 rounded-3xl border border-white/60 shadow-xl">
             <Button variant="ghost" className="rounded-2xl font-black text-[10px] uppercase tracking-widest px-6" asChild>
               <Link href="/tests">All</Link>
             </Button>
             <Button variant="ghost" className="rounded-2xl font-black text-[10px] uppercase tracking-widest px-6" asChild>
               <Link href="/tests?type=MOCK_TEST">Mock Tests</Link>
             </Button>
             <Button variant="ghost" className="rounded-2xl font-black text-[10px] uppercase tracking-widest px-6" asChild>
               <Link href="/tests?type=PYQ">PYQs</Link>
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tests.map((test) => {
            const cat = EXAM_CATEGORIES[test.category as keyof typeof EXAM_CATEGORIES];
            const Icon = cat.icon;
            return (
              <Card key={test.id} className="group border-none shadow-xl rounded-[3rem] overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white">
                <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                <CardHeader className="p-10">
                  <div className="flex items-center justify-between mb-8">
                    <Badge variant="secondary" className="px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500 border-none">
                      {test.type.replace("_", " ")}
                    </Badge>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span className="text-[10px] font-black uppercase tracking-widest">{test.duration} Min</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className={`w-14 h-14 rounded-2xl ${cat.bg} ${cat.accent} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-black text-slate-800 mb-1 group-hover:text-primary transition-colors">{test.title}</CardTitle>
                      <div className={`text-[10px] font-black uppercase tracking-widest ${cat.accent}`}>{cat.name}</div>
                    </div>
                  </div>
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
                    <Link href={`/tests/${test.id}`}>
                      <BookOpen className="mr-2 h-5 w-5" /> View Details
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}

          {tests.length === 0 && (
            <div className="col-span-full py-32 text-center bg-white/40 backdrop-blur-sm rounded-[4rem] border-4 border-dashed border-white/60">
              <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <GraduationCap className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2">No Tests Found</h3>
              <p className="text-slate-500 font-medium max-w-sm mx-auto">Try changing your filters or check back later for new uploads.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
