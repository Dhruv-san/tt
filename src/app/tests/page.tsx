export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ExamCategory, TestType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";

export default async function TestsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; type?: string }>;
}) {
  const { category, type } = await searchParams;

  const tests = await db.test.findMany({
    where: {
      ...(category ? { category: category as ExamCategory } : {}),
      ...(type ? { type: type as TestType } : {}),
    },
    include: {
      _count: {
        select: { questions: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto py-10 px-4 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight">Available Tests</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs mt-1">Select a category to refine your practice</p>
        </div>

        <div className="flex flex-wrap gap-2">
           <Button variant={!category ? "default" : "outline"} asChild size="sm" className="rounded-full px-6">
             <Link href="/tests">All Exams</Link>
           </Button>
           {Object.keys(EXAM_CATEGORIES).map((key) => {
             const id = key as ExamCategory;
             const cat = EXAM_CATEGORIES[id];
             return (
               <Button
                 key={id}
                 variant={category === id ? "default" : "outline"}
                 asChild
                 size="sm"
                 className="rounded-full px-6"
               >
                 <Link href={`/tests?category=${id}`}>{cat.name}</Link>
               </Button>
             );
           })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {tests.map((test) => {
          const cat = EXAM_CATEGORIES[test.category];
          const Icon = cat.icon;
          return (
            <Card key={test.id} className="flex flex-col border-none shadow-xl rounded-[2.5rem] overflow-hidden hover:shadow-2xl transition-all duration-300">
              <div className={`h-2 w-full bg-gradient-to-r ${cat.color}`} />
              <CardHeader className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="secondary" className="px-3 py-1 rounded-lg font-black text-[10px] uppercase tracking-widest bg-slate-100 text-slate-500">
                    {test.type.replace("_", " ")}
                  </Badge>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{test.duration} Minutes</span>
                </div>
                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-2xl ${cat.bg} ${cat.accent} flex items-center justify-center shrink-0 shadow-sm`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <CardTitle className="text-xl font-black line-clamp-1 mb-1">{test.title}</CardTitle>
                    <div className={`text-[10px] font-black uppercase tracking-widest ${cat.accent}`}>{cat.name}</div>
                  </div>
                </div>
                <CardDescription className="line-clamp-2 font-medium text-slate-400">{test.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 px-8 pb-8">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-center flex-1">
                    <div className="text-lg font-black text-slate-800">{test._count.questions}</div>
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Questions</div>
                  </div>
                  <div className="w-px h-8 bg-slate-200" />
                  <div className="text-center flex-1">
                    <div className="text-lg font-black text-slate-800">{test.totalMarks}</div>
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total Marks</div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-8 pt-0">
                <Button className="w-full h-14 rounded-2xl font-black text-lg shadow-lg shadow-primary/20 active:scale-[0.98] transition-all" asChild>
                  <Link href={`/tests/${test.id}`}>Take Test Now</Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
        {tests.length === 0 && (
          <div className="col-span-full text-center py-32 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <p className="text-slate-400 font-black uppercase tracking-widest">No tests found in this category.</p>
            <Button variant="link" asChild className="mt-2 text-primary font-bold">
              <Link href="/tests">Clear all filters</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
