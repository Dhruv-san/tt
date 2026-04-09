export const dynamic = "force-dynamic";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Trophy, AlertTriangle } from "lucide-react";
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
import { DeleteTestButton } from "./delete-test-button";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    redirect("/");
  }

  let tests: any[] = [];
  let isUsingFallback = false;

  try {
    // Check if the Proxy fallback is active
    if (db.constructor.name === 'Object' || (db as any)._isMock) {
       isUsingFallback = true;
    }

    const rawTests = await db.test.findMany({
      orderBy: { createdAt: "desc" },
    });
    // Serialize to avoid Next.js serialization errors (Date fields, etc)
    tests = JSON.parse(JSON.stringify(rawTests));
  } catch (e) {
    console.error("Admin Dashboard Fetch Error:", e);
  }

  return (
    <div className="container mx-auto py-10 px-4">
      {isUsingFallback && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-8 rounded-r-xl flex items-center gap-4">
           <AlertTriangle className="text-amber-500 h-6 w-6 shrink-0" />
           <div>
              <p className="font-bold text-amber-800">Connection Alert</p>
              <p className="text-sm text-amber-700">The application is currently running in fallback mode. DATABASE_URL may be missing or the connection failed. Changes will not be persisted.</p>
           </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-800 uppercase">Admin Dashboard</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-widest text-[10px] mt-1">Manage your examination vault</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline" className="rounded-xl font-bold border-2 border-slate-100 hover:bg-slate-50 h-12">
            <Link href="/admin/exams" className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-orange-500" /> Manage Exams
            </Link>
          </Button>
          <Button asChild variant="outline" className="rounded-xl font-bold border-2 border-slate-100 hover:bg-slate-50 h-12">
            <Link href="/admin/subjects" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" /> Manage Subjects
            </Link>
          </Button>
          <Button asChild className="rounded-xl font-bold shadow-lg shadow-primary/20 h-12 px-6">
            <Link href="/admin/tests/new">
              <Plus className="mr-2 h-4 w-4" /> Create New Test
            </Link>
          </Button>
        </div>
      </div>

      <div className="border-none shadow-2xl rounded-[2.5rem] bg-white overflow-x-auto">
        <div className="min-w-[800px]">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="border-none">
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6 pl-8">Test Title</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6 text-center">Category/Subject</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6 text-center">Type</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6 text-center">Duration</TableHead>
                <TableHead className="font-black text-xs uppercase tracking-widest text-slate-400 py-6 text-right pr-8">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tests.map((test) => {
                const cat = EXAM_CATEGORIES[test.category] || {
                  name: test.category || test.subject,
                  accent: "text-slate-600",
                  bg: "bg-slate-50"
                };
                return (
                  <TableRow key={test.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <TableCell className="font-bold text-slate-700 pl-8">{test.title}</TableCell>
                    <TableCell className="text-center">
                       <Badge variant="outline" className={`font-bold ${cat.accent} ${cat.bg} border-none px-3 py-1`}>
                         {cat.name}
                       </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                       <Badge className={`font-bold ${test.type === "PYQ" ? "bg-orange-100 text-orange-700 hover:bg-orange-100" : "bg-blue-100 text-blue-700 hover:bg-blue-100"} border-none px-3 py-1`}>
                         {test.type.replace("_", " ")}
                       </Badge>
                    </TableCell>
                    <TableCell className="text-center font-medium text-slate-500">{test.duration} mins</TableCell>
                    <TableCell className="text-right pr-8">
                      <div className="flex justify-end gap-2 items-center">
                        <Button variant="ghost" size="sm" asChild className="rounded-lg font-bold text-primary hover:bg-primary/5">
                          <Link href={`/admin/tests/${test.id}`}>Manage</Link>
                        </Button>
                        <DeleteTestButton testId={test.id} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {tests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-24">
                    <div className="flex flex-col items-center">
                       <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-4">
                          <BookOpen className="opacity-20 text-slate-300 h-8 w-8" />
                       </div>
                       <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No tests found</p>
                       <Button variant="link" asChild className="mt-2 font-bold"><Link href="/admin/tests/new">Create your first test</Link></Button>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
