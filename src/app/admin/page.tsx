export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Trophy, ShieldCheck, LayoutDashboard, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EXAM_CATEGORIES } from "@/lib/constants";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ErrorState } from "@/components/error-state";
import { DeleteTestButton } from "./delete-test-button";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/");
  }

  let tests: any[] = [];
  try {
    const rawTests = await db.test.findMany({
      orderBy: { createdAt: "desc" },
    });
    // Serialize to avoid Next.js serialization errors (Date fields, etc)
    tests = JSON.parse(JSON.stringify(rawTests));
  } catch (e) {
    return <div className="p-10"><ErrorState title="Database Error" message="Could not fetch management data from the vault." /></div>;
  }

  return (
    <div className="container mx-auto py-12 md:py-24 px-4 md:px-12">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-8 bg-white p-6 md:p-10 rounded-3xl md:rounded-[3rem] border border-slate-100 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50 rounded-full -mr-32 -mt-32 -z-10" />
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-3xl bg-slate-900 flex items-center justify-center text-white shadow-2xl">
            <ShieldCheck size={40} />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-slate-900 uppercase">Vault Control</h1>
            <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px] mt-1">Global Examination Management System</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button asChild variant="outline" className="h-14 rounded-2xl border-2 border-slate-100 font-black uppercase text-xs tracking-widest hover:bg-slate-50">
            <Link href="/admin/exams" className="flex items-center gap-2">
              <Trophy size={16} className="text-emerald-500" /> Exams
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-14 rounded-2xl border-2 border-slate-100 font-black uppercase text-xs tracking-widest hover:bg-slate-50">
            <Link href="/admin/subjects" className="flex items-center gap-2">
              <BookOpen size={16} className="text-emerald-500" /> Subjects
            </Link>
          </Button>
          <Button asChild className="h-14 px-8 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/20 active:scale-95 transition-all">
            <Link href="/admin/tests/new">
              <Plus className="mr-2 h-4 w-4" /> Create Test
            </Link>
          </Button>
        </div>
      </div>

      <div className="border-none shadow-2xl rounded-3xl md:rounded-[3.5rem] bg-white overflow-hidden p-2">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-none">
                  <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 py-8 pl-10">Test Profile</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 py-8 text-center">Vertical</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 py-8 text-center">Metric Type</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 py-8 text-center">SLA</TableHead>
                  <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 py-8 text-right pr-10">Operations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tests.map((test) => {
                  const cat = EXAM_CATEGORIES[test.category] || {
                    name: test.category || test.subject,
                    accent: "text-slate-500",
                    bg: "bg-slate-50"
                  };
                  return (
                    <TableRow key={test.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                      <TableCell className="pl-10 py-6">
                        <div className="flex flex-col">
                           <span className="font-black text-slate-900 uppercase tracking-tight text-sm">{test.title}</span>
                           <span className="text-[10px] font-bold text-slate-400 uppercase mt-1 tracking-widest">Year: {test.year || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                         <Badge variant="outline" className={`font-black text-[9px] uppercase tracking-widest ${cat.accent} ${cat.bg} border-none px-3 py-1 rounded-lg`}>
                           {cat.name}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                         <Badge className={`font-black text-[9px] uppercase tracking-widest ${test.type === "PYQ" ? "bg-emerald-900 text-white hover:bg-emerald-900" : "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"} border-none px-3 py-1 rounded-lg`}>
                           {test.type.replace("_", " ")}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                           <Clock size={12} />
                           {test.duration}m
                        </div>
                      </TableCell>
                      <TableCell className="text-right pr-10">
                        <div className="flex justify-end gap-3 items-center">
                          <Button variant="ghost" size="sm" asChild className="h-10 px-4 rounded-xl font-black text-[10px] uppercase tracking-widest text-emerald-600 hover:bg-emerald-50">
                            <Link href={`/admin/tests/${test.id}`}>Modify</Link>
                          </Button>
                          <DeleteTestButton testId={test.id} />
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {tests.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-32">
                      <div className="flex flex-col items-center">
                         <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center mb-8 border-2 border-dashed border-slate-200">
                            <LayoutDashboard className="opacity-20 text-slate-300 h-10 w-10" />
                         </div>
                         <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Vault empty. No test records found.</p>
                         <Button variant="link" asChild className="mt-4 font-black text-emerald-600 uppercase text-xs tracking-widest"><Link href="/admin/tests/new">Initialize First Test</Link></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </div>
  );
}
