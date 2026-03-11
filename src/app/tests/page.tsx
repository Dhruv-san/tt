export const dynamic = "force-dynamic";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { ArrowRight, GraduationCap } from "lucide-react";
import { getExams } from "@/lib/actions/exam-actions";

export default async function TestsPage() {
  const rawDbExams = await getExams();
  // Serialize
  const dbExams = JSON.parse(JSON.stringify(rawDbExams));

  // Combine hardcoded and dynamic exams
  const allExamMap: Record<string, any> = { ...EXAM_CATEGORIES };

  dbExams.forEach((exam: any) => {
    if (!allExamMap[exam.slug]) {
      allExamMap[exam.slug] = {
        name: exam.name,
        desc: exam.description || "National level competitive examination",
        icon: GraduationCap,
        bg: "bg-primary/10",
        accent: "text-primary",
        color: "from-primary to-blue-600"
      };
    }
  });

  return (
    <div className="min-h-screen gradient-bg py-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-20">
          <Badge className="mb-4 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-black uppercase tracking-[0.2em] text-[10px] border-none">
            Test Series Explorer
          </Badge>
          <h1 className="text-6xl md:text-7xl font-black text-slate-800 tracking-tighter uppercase mb-6">
            Choose Your <span className="text-primary">Exam</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium max-w-2xl mx-auto">
            Select an exam category to browse available mock tests, previous year papers, and specialized practice sets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Object.entries(allExamMap).map(([key, cat]) => {
            const Icon = cat.icon;
            return (
              <Card key={key} className="group border-none shadow-xl rounded-[3rem] overflow-hidden hover:shadow-2xl transition-all duration-500 bg-white">
                <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                <CardHeader className="p-12 text-center">
                  <div className={`w-20 h-20 rounded-[2rem] ${cat.bg} ${cat.accent} flex items-center justify-center shadow-lg mx-auto mb-8 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-10 w-10" />
                  </div>
                  <CardTitle className="text-3xl font-black text-slate-800 mb-2">{cat.name}</CardTitle>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{cat.desc}</p>
                </CardHeader>

                <CardContent className="px-12 pb-8">
                  <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="outline" className="rounded-lg font-bold text-[10px] uppercase text-slate-400 border-slate-100">Mock Tests</Badge>
                    <Badge variant="outline" className="rounded-lg font-bold text-[10px] uppercase text-slate-400 border-slate-100">PYQs</Badge>
                    <Badge variant="outline" className="rounded-lg font-bold text-[10px] uppercase text-slate-400 border-slate-100">Practice</Badge>
                  </div>
                </CardContent>

                <CardFooter className="px-12 pb-12">
                  <Button className="w-full h-16 rounded-2xl font-black text-lg shadow-lg shadow-primary/20 group-hover:bg-primary transition-all" asChild>
                    <Link href={`/tests/${key}`}>
                      Explore Tests <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
