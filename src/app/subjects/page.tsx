export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Tags, ChevronRight, Globe } from "lucide-react";
import {
  MathIcon,
  ScienceIcon,
  HistoryIcon,
  GeographyIcon,
  PolityIcon,
  EconomicsIcon,
  EnglishIcon,
  ReasoningIcon
} from "@/components/icons";

export default async function SubjectsPage() {
  const subjects = [
    { name: "General", desc: "Current affairs and general knowledge", color: "from-slate-500 to-slate-600", icon: Globe },
    { name: "Mathematics", desc: "Quantitative aptitude and advanced math", color: "from-blue-500 to-indigo-600", icon: MathIcon },
    { name: "Science", desc: "Physics, Chemistry, and Biology", color: "from-emerald-500 to-teal-600", icon: ScienceIcon },
    { name: "History", desc: "Ancient, Medieval, and Modern history", color: "from-orange-500 to-red-600", icon: HistoryIcon },
    { name: "Geography", desc: "Physical and political geography", color: "from-cyan-500 to-blue-600", icon: GeographyIcon },
    { name: "Polity", desc: "Indian constitution and political systems", color: "from-rose-500 to-pink-600", icon: PolityIcon },
    { name: "Economics", desc: "Macro and micro economics", color: "from-amber-500 to-yellow-600", icon: EconomicsIcon },
    { name: "English", desc: "Grammar, vocabulary, and comprehension", color: "from-purple-500 to-violet-600", icon: EnglishIcon },
    { name: "Reasoning", desc: "Logical and analytical reasoning", color: "from-teal-500 to-emerald-600", icon: ReasoningIcon },
  ];

  return (
    <div className="min-h-screen gradient-bg py-20 px-6">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary shadow-2xl shadow-primary/20 mb-8">
            <Tags className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-800 mb-4 tracking-tighter">Subject Explorer</h1>
          <p className="text-slate-500 text-xl font-medium max-w-2xl mx-auto">
            Focus your preparation on specific topics. Master each subject individually.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {subjects.map((s) => {
            const Icon = s.icon;
            return (
              <Link href={`/subjects/${s.name}`} key={s.name} className="group">
                <Card className="h-full border-none shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden rounded-[2.5rem] bg-white group-hover:-translate-y-2">
                  <div className={`h-3 w-full bg-gradient-to-r ${s.color}`} />
                  <CardHeader className="p-8">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-6 shadow-lg rotate-3 group-hover:rotate-0 transition-transform`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <CardTitle className="text-2xl font-black text-slate-800 mb-2 group-hover:text-primary transition-colors">
                      {s.name}
                    </CardTitle>
                    <CardDescription className="text-base font-medium text-slate-400 mb-6 leading-relaxed">
                      {s.desc}
                    </CardDescription>
                    <div className="flex items-center text-primary font-black text-sm uppercase tracking-widest gap-2">
                      Start Practice <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
