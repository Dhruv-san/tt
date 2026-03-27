export const dynamic = "force-dynamic";
import Link from "next/link";
import { ChevronRight, History, GraduationCap, FileText } from "lucide-react";
import { EXAM_CATEGORIES } from "@/lib/constants";
import { getExams } from "@/lib/actions/exam-actions";
import { Badge } from "@/components/ui/badge";

export default async function PYQsPage() {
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
        <div className="text-center mb-16 relative">
          <Badge className="mb-4 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-700 font-black uppercase tracking-[0.2em] text-[10px] border-none">
            Historical Data Vault
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-4 tracking-tighter uppercase">Authentic <span className="text-emerald-600">PYQs</span></h1>
          <p className="text-slate-500 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
            Access authentic question papers from previous years to understand actual exam trends.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {Object.entries(allExamMap).map(([id, cat]) => {
            const Icon = cat.icon;
            return (
              <Link href={`/tests/${id}?type=PYQ`} key={id} className="group">
                <div className="h-full shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-[3.5rem] bg-white relative flex flex-col border border-white/50 group-hover:-translate-y-2">
                  <div className={`h-3 w-full bg-gradient-to-r ${cat.color}`} />
                  <div className="p-10 relative z-10 flex flex-col flex-1">
                    <div className={`w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 mb-8 shadow-sm group-hover:bg-emerald-600 group-hover:text-white transition-all`}>
                      <FileText size={24} />
                    </div>
                    <div className="text-3xl font-black text-slate-900 mb-2 group-hover:text-emerald-600 transition-colors tracking-tight uppercase">
                      {cat.name}
                    </div>
                    <div className="text-sm font-bold text-slate-400 mb-10 leading-relaxed uppercase tracking-widest">
                      {cat.desc}
                    </div>
                    <div className="mt-auto flex items-center text-emerald-600 font-black text-[10px] uppercase tracking-[0.3em] gap-2">
                      View Papers <ChevronRight size={14} className="group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
