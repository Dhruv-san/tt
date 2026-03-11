export const dynamic = "force-dynamic";
import Link from "next/link";
import { ChevronRight, History, GraduationCap } from "lucide-react";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { getExams } from "@/lib/actions/exam-actions";

export default async function PYQsPage() {
  const rawDbExams = await getExams();
  // Serialize
  const dbExams = JSON.parse(JSON.stringify(rawDbExams));

  // Combine hardcoded defaults with dynamic exams
  const defaultKeys = ["UPSC", "SSC", "SSC_CHSL", "MTS", "JEE"];
  const allExamSlugs = new Set([...defaultKeys, ...dbExams.map((e: any) => e.slug)]);

  return (
    <div className="min-h-screen gradient-bg container-dots py-20 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16 relative">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-white shadow-2xl mb-8 relative group">
             <div className="absolute inset-0 logo-pattern rounded-[2.5rem]" />
             <History className="h-10 w-10 text-primary relative z-10 group-hover:scale-110 transition-transform duration-500" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tighter uppercase">Previous Year Papers</h1>
          <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Access authentic question papers from previous years to understand the actual exam pattern and difficulty.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {Array.from(allExamSlugs).map((id) => {
            const cat = EXAM_CATEGORIES[id as keyof typeof EXAM_CATEGORIES] || {
              name: dbExams.find((e: any) => e.slug === id)?.name || id,
              desc: "Previous year papers for " + id,
              icon: GraduationCap,
              color: "from-slate-400 to-slate-600"
            };
            const Icon = cat.icon;
            return (
              <Link href={`/tests/${id}?type=PYQ`} key={id} className="group">
                <div className="h-full shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-[3rem] bg-white relative flex flex-col border border-white/50 group-hover:-translate-y-2">
                  <div className="absolute inset-0 logo-pattern opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                  <div className="p-10 relative z-10 flex flex-col flex-1">
                    <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${cat.color} flex items-center justify-center text-white mb-8 shadow-lg rotate-3 group-hover:rotate-0 transition-transform`}>
                      <Icon className="h-10 w-10 block" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 mb-2 group-hover:text-primary transition-colors tracking-tight">
                      {cat.name}
                    </div>
                    <div className="text-base font-medium text-slate-400 mb-10 leading-relaxed">
                      {cat.desc}
                    </div>
                    <div className="mt-auto flex items-center text-primary font-black text-xs uppercase tracking-[0.2em] gap-2">
                      Explore Papers <ChevronRight className="h-4 w-4 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-20 p-12 bg-white/40 backdrop-blur-sm rounded-[4rem] border-4 border-dashed border-white/60 text-center shadow-inner">
          <h3 className="text-2xl font-black text-slate-400 tracking-tight uppercase">More categories coming soon...</h3>
        </div>
      </div>
    </div>
  );
}
