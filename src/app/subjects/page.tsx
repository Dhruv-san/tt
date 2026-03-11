export const dynamic = "force-dynamic";
import Link from "next/link";
import { Tags, ChevronRight, BookOpen } from "lucide-react";
import { getSubjects } from "@/lib/actions/subject-actions";
import {
  GeneralIcon,
  MathIcon,
  ScienceIcon,
  HistoryIcon,
  GeographyIcon,
  PolityIcon,
  EconomicsIcon,
  EnglishIcon,
  ReasoningIcon,
  BusinessIcon,
  ManagementIcon,
  AccountingIcon,
  CommunicationIcon,
  LawIcon
} from "@/components/icons";

const ICON_MAP: Record<string, any> = {
  "General": GeneralIcon,
  "Mathematics": MathIcon,
  "Science": ScienceIcon,
  "History": HistoryIcon,
  "Geography": GeographyIcon,
  "Polity": PolityIcon,
  "Economics": EconomicsIcon,
  "English": EnglishIcon,
  "Reasoning": ReasoningIcon,
  "E-Commerce": BusinessIcon,
  "Logistics": BusinessIcon,
  "CRM": ManagementIcon,
  "IR Management": ManagementIcon,
  "Role Play": GeneralIcon,
  "Org Behaviour": ManagementIcon,
  "Managerial Econ": EconomicsIcon,
  "Accounting": AccountingIcon,
  "Business Env": BusinessIcon,
  "Constitution": LawIcon,
  "Communication": CommunicationIcon,
};

const COLOR_MAP: Record<string, string> = {
  "General": "from-slate-500 to-slate-600",
  "Mathematics": "from-blue-500 to-indigo-600",
  "Science": "from-emerald-500 to-teal-600",
  "History": "from-orange-500 to-red-600",
  "Geography": "from-cyan-500 to-blue-600",
  "Polity": "from-rose-500 to-pink-600",
  "Economics": "from-amber-500 to-yellow-600",
  "English": "from-purple-500 to-violet-600",
  "Reasoning": "from-teal-500 to-emerald-600",
};

const DEFAULT_COLOR = "from-primary to-primary/80";

export default async function SubjectsPage() {
  const rawDbSubjects = await getSubjects();
  // Serialize
  const dbSubjects = JSON.parse(JSON.stringify(rawDbSubjects));

  // Combine defaults with DB subjects
  const defaultSubjects = [
    { name: "General", desc: "Current affairs and general knowledge" },
    { name: "Mathematics", desc: "Quantitative aptitude and advanced math" },
    { name: "Science", desc: "Physics, Chemistry, and Biology" },
    { name: "History", desc: "Ancient, Medieval, and Modern history" },
    { name: "Geography", desc: "Physical and political geography" },
    { name: "Polity", desc: "Indian constitution and political systems" },
    { name: "Economics", desc: "Macro and micro economics" },
    { name: "English", desc: "Grammar, vocabulary, and comprehension" },
    { name: "Reasoning", desc: "Logical and analytical reasoning" },
  ];

  // Map DB subjects to the format expected by UI
  const mappedDbSubjects = dbSubjects.map((s: any) => ({
    name: s.name,
    desc: s.description || "Specialized practice module",
    isDb: true
  }));

  // Deduplicate case-insensitively
  const allSubjects = [...mappedDbSubjects];
  defaultSubjects.forEach(ds => {
    if (!allSubjects.find(s => s.name.toLowerCase() === ds.name.toLowerCase())) {
      allSubjects.push(ds);
    }
  });

  return (
    <div className="min-h-screen gradient-bg container-dots py-20 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-24 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-primary/5 blur-[100px] -z-10" />
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-[2.5rem] bg-white shadow-2xl mb-8 relative group">
             <div className="absolute inset-0 logo-pattern rounded-[2.5rem]" />
             <Tags className="h-10 w-10 text-primary relative z-10 group-hover:scale-110 transition-transform duration-500" />
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-slate-800 mb-6 tracking-tighter uppercase leading-none text-center">
            Subject <span className="text-primary italic">Vault.</span>
          </h1>
          <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto leading-relaxed text-center">
            Focus your preparation on specific topics. Master each subject individually with our specialized practice modules.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {allSubjects.map((s) => {
            const Icon = ICON_MAP[s.name] || ICON_MAP[s.name.replace("-", " ")] || BookOpen;
            const color = COLOR_MAP[s.name] || DEFAULT_COLOR;
            return (
              <Link href={`/subjects/${s.name}`} key={s.name} className="group">
                <div className="h-full shadow-xl group-hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-[3rem] bg-white/80 backdrop-blur-md relative group-hover:-translate-y-3 border border-white/50 flex flex-col">
                  <div className="absolute inset-0 logo-pattern opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className={`h-3 w-full bg-gradient-to-r ${color}`} />
                  <div className="p-10 relative z-10 flex flex-col flex-1">
                    <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${color} flex items-center justify-center text-white mb-8 shadow-2xl rotate-6 group-hover:rotate-0 transition-all duration-500`}>
                      <Icon className="h-10 w-10 block" />
                    </div>
                    <div className="text-3xl font-black text-slate-800 mb-3 group-hover:text-primary transition-colors tracking-tight leading-none">
                      {s.name}
                    </div>
                    <div className="text-base font-bold text-slate-400 mb-10 leading-relaxed">
                      {s.desc}
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                       <div className="flex items-center text-primary font-black text-xs uppercase tracking-[0.2em] gap-2">
                         Start Practice <ChevronRight className="h-4 w-4 group-hover:translate-x-2 transition-transform" />
                       </div>
                       <div className="sv-logo-css scale-75 opacity-20 group-hover:opacity-100 transition-all" />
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
