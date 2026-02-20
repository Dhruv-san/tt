import { ExamCategory } from "@prisma/client";
import { LogoUPSC, LogoSSC, LogoJEE, HistoryIcon, ScienceIcon, GeneralIcon } from "@/components/icons";

export const EXAM_CATEGORIES = {
  [ExamCategory.UPSC]: {
    name: "UPSC CSE",
    desc: "Civil Services Examination",
    color: "from-blue-600 to-indigo-700",
    icon: LogoUPSC,
    accent: "text-blue-600",
    bg: "bg-blue-50"
  },
  [ExamCategory.SSC]: {
    name: "SSC CGL",
    desc: "Combined Graduate Level",
    color: "from-emerald-600 to-teal-700",
    icon: LogoSSC,
    accent: "text-emerald-600",
    bg: "bg-emerald-50"
  },
  [ExamCategory.SSC_CHSL]: {
    name: "SSC CHSL",
    desc: "Combined Higher Secondary",
    color: "from-orange-500 to-red-600",
    icon: HistoryIcon,
    accent: "text-orange-600",
    bg: "bg-orange-50"
  },
  [ExamCategory.MTS]: {
    name: "SSC MTS",
    desc: "Multi-Tasking Staff",
    color: "from-pink-500 to-rose-600",
    icon: GeneralIcon,
    accent: "text-pink-600",
    bg: "bg-pink-50"
  },
  [ExamCategory.JEE]: {
    name: "JEE Mains",
    desc: "Engineering Entrance",
    color: "from-purple-600 to-violet-700",
    icon: LogoJEE,
    accent: "text-purple-600",
    bg: "bg-purple-50"
  },
  [ExamCategory.OTHERS]: {
    name: "Others",
    desc: "Various other exams",
    color: "from-slate-600 to-slate-700",
    icon: ScienceIcon,
    accent: "text-slate-600",
    bg: "bg-slate-50"
  }
};
