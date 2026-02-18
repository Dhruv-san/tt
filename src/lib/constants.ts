import { ExamCategory } from "@prisma/client";
import { Landmark, Briefcase, FileText, Users, Atom, GraduationCap } from "lucide-react";

export const EXAM_CATEGORIES = {
  [ExamCategory.UPSC]: {
    name: "UPSC CSE",
    desc: "Civil Services Examination",
    color: "from-blue-600 to-indigo-700",
    icon: Landmark,
    accent: "text-blue-600",
    bg: "bg-blue-50"
  },
  [ExamCategory.SSC]: {
    name: "SSC CGL",
    desc: "Combined Graduate Level",
    color: "from-emerald-600 to-teal-700",
    icon: Briefcase,
    accent: "text-emerald-600",
    bg: "bg-emerald-50"
  },
  [ExamCategory.SSC_CHSL]: {
    name: "SSC CHSL",
    desc: "Combined Higher Secondary",
    color: "from-orange-500 to-red-600",
    icon: FileText,
    accent: "text-orange-600",
    bg: "bg-orange-50"
  },
  [ExamCategory.MTS]: {
    name: "SSC MTS",
    desc: "Multi-Tasking Staff",
    color: "from-pink-500 to-rose-600",
    icon: Users,
    accent: "text-pink-600",
    bg: "bg-pink-50"
  },
  [ExamCategory.JEE]: {
    name: "JEE Mains",
    desc: "Engineering Entrance",
    color: "from-purple-600 to-violet-700",
    icon: Atom,
    accent: "text-purple-600",
    bg: "bg-purple-50"
  },
  [ExamCategory.OTHERS]: {
    name: "Others",
    desc: "Various other exams",
    color: "from-slate-600 to-slate-700",
    icon: GraduationCap,
    accent: "text-slate-600",
    bg: "bg-slate-50"
  }
};
