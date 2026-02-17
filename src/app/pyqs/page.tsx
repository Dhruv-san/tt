export const dynamic = "force-dynamic";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ExamCategory } from "@prisma/client";
import { FileText, ChevronRight, History } from "lucide-react";

const PYQ_CATEGORIES = [
  { name: "UPSC CSE", id: ExamCategory.UPSC, desc: "Civil Services Previous Papers", color: "from-blue-500 to-indigo-600" },
  { name: "SSC CGL", id: ExamCategory.SSC, desc: "CGL Tier I & II Papers", color: "from-emerald-500 to-teal-600" },
  { name: "SSC CHSL", id: ExamCategory.SSC_CHSL, desc: "Combined Higher Secondary Papers", color: "from-orange-500 to-red-600" },
  { name: "SSC MTS", id: ExamCategory.MTS, desc: "Multi-Tasking Staff Papers", color: "from-pink-500 to-rose-600" },
  { name: "JEE Main", id: ExamCategory.JEE, desc: "Engineering Entrance Papers", color: "from-purple-500 to-violet-600" },
];

export default function PYQsPage() {
  return (
    <div className="min-h-screen gradient-bg py-20 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary shadow-2xl shadow-primary/20 mb-8">
            <History className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tighter">Previous Year Papers</h1>
          <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto">
            Access authentic question papers from previous years to understand the actual exam pattern and difficulty.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PYQ_CATEGORIES.map((cat) => (
            <Link href={`/tests?type=PYQ&category=${cat.id}`} key={cat.id} className="group">
              <Card className="h-full border-none shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden rounded-[2.5rem] bg-white group-hover:-translate-y-2">
                <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                <CardHeader className="p-8">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-6 shadow-lg rotate-3 group-hover:rotate-0 transition-transform`}>
                    <FileText className="h-7 w-7" />
                  </div>
                  <CardTitle className="text-2xl font-black text-slate-800 mb-2 group-hover:text-primary transition-colors">
                    {cat.name}
                  </CardTitle>
                  <CardDescription className="text-base font-medium text-slate-400 mb-6 leading-relaxed">
                    {cat.desc}
                  </CardDescription>
                  <div className="flex items-center text-primary font-black text-sm uppercase tracking-widest gap-2">
                    Explore Papers <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-20 p-10 bg-white/50 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-slate-200 text-center">
          <h3 className="text-xl font-bold text-slate-400">More categories coming soon...</h3>
        </div>
      </div>
    </div>
  );
}
