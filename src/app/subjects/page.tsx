export const dynamic = "force-dynamic";
import Link from "next/link";
import { Tags, ChevronRight } from "lucide-react";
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

export default async function SubjectsPage() {
  const subjects = [
    { name: "General", desc: "Current affairs and general knowledge", color: "from-slate-500 to-slate-600", icon: GeneralIcon },
    { name: "Mathematics", desc: "Quantitative aptitude and advanced math", color: "from-blue-500 to-indigo-600", icon: MathIcon },
    { name: "Science", desc: "Physics, Chemistry, and Biology", color: "from-emerald-500 to-teal-600", icon: ScienceIcon },
    { name: "History", desc: "Ancient, Medieval, and Modern history", color: "from-orange-500 to-red-600", icon: HistoryIcon },
    { name: "Geography", desc: "Physical and political geography", color: "from-cyan-500 to-blue-600", icon: GeographyIcon },
    { name: "Polity", desc: "Indian constitution and political systems", color: "from-rose-500 to-pink-600", icon: PolityIcon },
    { name: "Economics", desc: "Macro and micro economics", color: "from-amber-500 to-yellow-600", icon: EconomicsIcon },
    { name: "English", desc: "Grammar, vocabulary, and comprehension", color: "from-purple-500 to-violet-600", icon: EnglishIcon },
    { name: "Reasoning", desc: "Logical and analytical reasoning", color: "from-teal-500 to-emerald-600", icon: ReasoningIcon },

    // New Subjects
    { name: "E-commerce", desc: "Digital markets, online trading and platforms", color: "from-indigo-500 to-blue-700", icon: BusinessIcon },
    { name: "Logistics", desc: "Supply chain management and distribution", color: "from-orange-400 to-amber-600", icon: BusinessIcon },
    { name: "CRM", desc: "Customer relationship management strategies", color: "from-pink-500 to-purple-600", icon: ManagementIcon },
    { name: "IR Management", desc: "Industrial relations and labor management", color: "from-slate-600 to-gray-800", icon: ManagementIcon },
    { name: "Role Play", desc: "Simulations and behavioral role play", color: "from-violet-500 to-indigo-600", icon: GeneralIcon },
    { name: "Org Behaviour", desc: "Study of human behavior in organizations", color: "from-cyan-600 to-teal-700", icon: ManagementIcon },
    { name: "Managerial Econ", desc: "Economics for business decision making", color: "from-emerald-600 to-green-700", icon: EconomicsIcon },
    { name: "Accounting", desc: "Cost and management accounting principles", color: "from-blue-700 to-indigo-800", icon: AccountingIcon },
    { name: "Business Env", desc: "Social, political and legal business context", color: "from-rose-600 to-red-700", icon: BusinessIcon },
    { name: "Constitution", desc: "Indian Constitution and legal framework", color: "from-amber-600 to-orange-700", icon: LawIcon },
    { name: "Communication", desc: "Resume writing and corporate communication", color: "from-teal-500 to-emerald-600", icon: CommunicationIcon },
  ];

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
          {subjects.map((s) => {
            const Icon = s.icon;
            return (
              <Link href={`/subjects/${s.name}`} key={s.name} className="group">
                <div className="h-full shadow-xl group-hover:shadow-2xl transition-all duration-500 overflow-hidden rounded-[3rem] bg-white/80 backdrop-blur-md relative group-hover:-translate-y-3 border border-white/50 flex flex-col">
                  <div className="absolute inset-0 logo-pattern opacity-0 group-hover:opacity-10 transition-opacity" />
                  <div className={`h-3 w-full bg-gradient-to-r ${s.color}`} />
                  <div className="p-10 relative z-10 flex flex-col flex-1">
                    <div className={`w-20 h-20 rounded-[2rem] bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-8 shadow-2xl rotate-6 group-hover:rotate-0 transition-all duration-500`}>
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
