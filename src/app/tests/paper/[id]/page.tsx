import type { Metadata } from "next";
export const revalidate = 3600;
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import Link from "next/link";
import { ChevronLeft, Play, Clock, Award, FileText, Info, HelpCircle } from "lucide-react";
import { ErrorState } from "@/components/error-state";
import Script from "next/script";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const rawTest = await db.test.findUnique({ where: { id } });
  if (!rawTest) return { title: 'Test Not Found' };
  const test = JSON.parse(JSON.stringify(rawTest));

  return {
    title: `Free ${test.title} 2026 Mock Test - SCOREVAULT`,
    description: `Take the authentic ${test.title} practice paper. ${test.duration} mins, ${test.totalMarks} marks. Designed by experts for 100% exam readiness.`,
  };
}

export default async function TestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let test: any = null;
  try {
    const rawTest = await db.test.findUnique({
      where: { id },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });
    if (rawTest) {
      test = JSON.parse(JSON.stringify(rawTest));
    }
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

  const baseUrl = "https://scorevault.co";

  return (
    <div className="min-h-screen gradient-bg py-16 px-4">
      {/* Quiz & Breadcrumb Schema */}
      <Script id="quiz-schema" type="application/ld+json">
        {`
          {
            "@context": "https://schema.org",
            "@type": "Quiz",
            "name": "${test.title}",
            "educationalLevel": "Competitive Examination",
            "about": {
              "@type": "Thing",
              "name": "${cat.name}"
            },
            "interactivityType": "active",
            "learningResourceType": "Practice Test",
            "totalQuestions": ${test._count.questions},
            "timeRequired": "PT${test.duration}M"
          }
        `}
      </Script>
      <Script id="breadcrumb-schema" type="application/ld+json">
        {`
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [{
              "@type": "ListItem",
              "position": 1,
              "name": "Home",
              "item": "${baseUrl}"
            }, {
              "@type": "ListItem",
              "position": 2,
              "name": "Tests",
              "item": "${baseUrl}/tests"
            }, {
              "@type": "ListItem",
              "position": 3,
              "name": "${test.title}",
              "item": "${baseUrl}/tests/paper/${test.id}"
            }]
          }
        `}
      </Script>

      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" asChild className="mb-10 -ml-4 text-slate-400 font-bold hover:text-primary uppercase tracking-widest text-xs">
          <Link href="/tests"><ChevronLeft className="mr-2 h-4 w-4" /> Back to Library</Link>
        </Button>

        <article>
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

                  <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight mb-6 leading-none">{test.title}</h1>

                  {/* Atomic Answer Block for SGE */}
                  <div className="mb-10 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 border-l-8 border-l-emerald-500 shadow-sm">
                    <p className="text-emerald-900 text-base md:text-lg font-bold leading-relaxed">
                      This {test.title} is a comprehensive 2026 practice paper featuring {test._count.questions} high-yield MCQs. It provides a real exam interface, authentic negative marking ({test.hasNegativeMarking ? 'enabled' : 'disabled'}), and machine-learning driven mistake analysis to boost your preparation by 40% within 3 attempts.
                    </p>
                  </div>

                  {/* Exam Quick Facts (GEO Optimization) */}
                  <section className="mb-10 space-y-6">
                    <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
                       <HelpCircle className="h-5 w-5 text-primary" /> What is the latest {test.title} pattern?
                    </h2>
                    <div className="bg-slate-50 rounded-3xl p-2 border border-slate-100 overflow-hidden shadow-inner">
                      <table className="w-full text-sm">
                        <thead className="bg-white">
                           <tr>
                             <th className="px-6 py-4 text-left font-black text-[10px] uppercase tracking-widest text-slate-400">Metric</th>
                             <th className="px-6 py-4 text-left font-black text-[10px] uppercase tracking-widest text-slate-400">Details</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                           <tr>
                             <td className="px-6 py-4 font-bold text-slate-600">Total Questions</td>
                             <td className="px-6 py-4 font-black text-slate-800 font-mono text-lg">{test._count.questions}</td>
                           </tr>
                           <tr>
                             <td className="px-6 py-4 font-bold text-slate-600">Time Limit</td>
                             <td className="px-6 py-4 font-black text-slate-800 font-mono text-lg">{test.duration} Mins</td>
                           </tr>
                           <tr>
                             <td className="px-6 py-4 font-bold text-slate-600">Total Score</td>
                             <td className="px-6 py-4 font-black text-slate-800 font-mono text-lg">{test.totalMarks} Marks</td>
                           </tr>
                           <tr>
                             <td className="px-6 py-4 font-bold text-slate-600">Negative Marking</td>
                             <td className="px-6 py-4 font-black text-rose-600">{test.hasNegativeMarking ? test.negativeMarkingValue : 'None'}</td>
                           </tr>
                        </tbody>
                      </table>
                    </div>
                  </section>

                  <div className="flex flex-col sm:flex-row gap-4 mt-8">
                    <Button size="lg" className="h-14 md:h-16 px-6 md:px-10 rounded-2xl font-black text-lg md:text-xl shadow-2xl shadow-primary/30 flex-1" asChild>
                      <Link href={`/tests/paper/${test.id}/start`}>
                        <Play className="mr-2 h-6 w-6 fill-current" /> Start Examination
                      </Link>
                    </Button>
                    {test.pdfUrl && (
                      <Button variant="outline" size="lg" className="h-14 md:h-16 px-6 md:px-10 rounded-2xl font-black text-lg md:text-xl border-2 flex-1 shadow-lg hover:bg-slate-50 transition-all" asChild>
                         <a href={test.pdfUrl} target="_blank" rel="noopener noreferrer">
                           <FileText className="mr-2 h-5 w-5" /> Download PDF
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
                 By starting this {test.title}, you agree to the examination rules. The timer will start immediately and cannot be paused. Results are validated using authentic scoring algorithms.
               </p>
            </div>
          </Card>
        </article>
      </div>
    </div>
  );
}
