export const dynamic = "force-dynamic";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { ArrowRight, GraduationCap, Zap } from "lucide-react";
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
        bg: "bg-emerald-100",
        accent: "text-emerald-600",
        color: "from-emerald-500 to-emerald-700"
      };
    }
  });

  return (
    <div className="min-h-screen bg-slate-50/50 py-20 px-6">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-20">
          <Badge className="mb-4 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-black uppercase tracking-[0.2em] text-[10px] border-none">
            Mock Test Engine
          </Badge>
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 tracking-tighter uppercase mb-6">
            Practice <span className="text-emerald-600">Mocks</span>
          </h1>
          <p className="text-slate-500 text-lg font-medium max-w-2xl mx-auto">
            High-precision mock papers designed to mirror the actual exam environment and difficulty.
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
                    <Icon size={40} />
                  </div>
                  <CardTitle className="text-3xl font-black text-slate-900 mb-2">{cat.name}</CardTitle>
                  <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">{cat.desc}</p>
                </CardHeader>

                <CardFooter className="px-12 pb-12">
                  <Button className="w-full h-16 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-lg shadow-lg shadow-emerald-500/20 group-hover:translate-y-[-2px] transition-all" asChild>
                    <Link href={`/tests/${key}?type=MOCK_TEST`}>
                      Explore Mocks <ArrowRight className="ml-2 h-5 w-5" />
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
