import type { Metadata } from "next";
export const revalidate = 3600;
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { ChevronLeft, GraduationCap, Clock, Award, FileText } from "lucide-react";
import { ErrorState } from "@/components/error-state";


export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const { subject: slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();
  const subjectRecord = await db.subject.findUnique({ where: { slug: decodedSlug } });
  const name = subjectRecord?.name || decodedSlug;

  return {
    title: `${name} Practice Tests - SCOREVAULT`,
    description: `Master ${name} for your competitive exams with curated practice tests and questions on SCOREVAULT.`,
  };
}

export default async function SubjectTestsPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject: slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();

  // Try to find the actual subject by slug first to get the display name
  const subjectRecord = await db.subject.findUnique({
    where: { slug: decodedSlug }
  });

  const displayName = subjectRecord?.name || decodedSlug;

  let tests: any[] = [];
  try {
    const rawTests = await db.test.findMany({
      where: {
        OR: [
          { subject: { equals: displayName, mode: 'insensitive' } },
          { category: { equals: displayName, mode: 'insensitive' } },
          { subject: { equals: decodedSlug, mode: 'insensitive' } },
          { category: { equals: decodedSlug, mode: 'insensitive' } }
        ]
      },
      include: {
        _count: {
          select: { questions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
    tests = JSON.parse(JSON.stringify(rawTests));
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Database Error" message="Could not fetch practice tests for this subject." /></div>;
  }

  return (
    <div className="min-h-screen gradient-bg py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <Button variant="ghost" asChild className="mb-8 -ml-4 text-slate-500 font-black hover:text-primary uppercase tracking-widest text-xs">
          <Link href="/subjects"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Subjects</Link>
        </Button>

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-primary/10 text-primary font-black text-xs uppercase tracking-widest mb-4">
              < GraduationCap className="h-4 w-4" />
              Subject Specialization
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-slate-800 uppercase">{displayName} Practice</h1>
            <p className="text-slate-500 font-medium mt-2 text-lg">Master {displayName} with these targeted practice sets.</p>
          </div>
          <div className="bg-white/50 backdrop-blur-md px-6 py-4 rounded-[2rem] border border-white/50 shadow-xl">
             <span className="text-3xl font-black text-primary">{tests.length}</span>
             <span className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">Available Sets</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tests.map((test) => {
            const cat = EXAM_CATEGORIES[test.category] || {
              name: test.category || test.subject,
              color: "from-slate-600 to-slate-700",
              icon: FileText,
              accent: "text-slate-600",
              bg: "bg-slate-50"
            };
            const Icon = cat.icon;
            return (
              <Card key={test.id} className="group border-none shadow-xl rounded-[3rem] overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white/80 backdrop-blur-sm">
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
                  <div className="grid grid-cols-2 gap-4 p-5 bg-slate-50/50 rounded-[2rem] border border-slate-100">
                    <div className="text-center">
                      <div className="text-xl font-black text-slate-800">{test._count.questions}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Questions</div>
                    </div>
                    <div className="text-center border-l border-slate-200">
                      <div className="text-xl font-black text-slate-800">{test.totalMarks}</div>
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Marks</div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="px-10 pb-10">
                  <Button className="w-full h-14 rounded-2xl font-black text-lg shadow-lg shadow-primary/20 group-hover:translate-y-[-2px] transition-all" asChild>
                    <Link href={`/tests/paper/${test.id}`}>
                      <Award className="mr-2 h-5 w-5" /> Start Practice
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}

          {tests.length === 0 && (
            <div className="col-span-full py-32 text-center bg-white/40 backdrop-blur-sm rounded-[4rem] border-4 border-dashed border-white/60">
              <div className="w-20 h-20 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                < GraduationCap className="h-10 w-10 text-slate-300" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2">No Practice Sets Yet</h3>
              <p className="text-slate-500 font-medium mb-8 max-w-sm mx-auto">We are currently preparing specialized sets for {displayName}. Check back soon!</p>
              <Button variant="outline" asChild className="rounded-2xl font-bold px-8">
                <Link href="/subjects">Explore Other Subjects</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
