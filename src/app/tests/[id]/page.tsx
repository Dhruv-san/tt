import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle2, Clock, HelpCircle, Trophy, FileText, Download, AlertTriangle } from "lucide-react";

export default async function TestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let test = null;
  let error = null;

  try {
    test = await db.test.findUnique({
      where: { id },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });
  } catch (e) {
    console.error("DB Error:", e);
    error = "Unable to fetch test details. Please check your database connection.";
  }

  if (error) {
    return (
      <div className="container mx-auto py-20 px-6 text-center">
        <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Service Unavailable</h1>
        <p className="text-slate-500">{error}</p>
        <Button className="mt-8" asChild><Link href="/tests">Back to Tests</Link></Button>
      </div>
    );
  }

  if (!test) notFound();

  return (
    <div className="container mx-auto py-10 max-w-4xl px-4 min-h-screen gradient-bg">
      <Card className="border-none shadow-2xl rounded-[3rem] overflow-hidden bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center border-b p-10 bg-slate-50/50">
          <div className="flex justify-center mb-6">
            <div className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-widest border border-primary/20">
              {test.category} • {test.type.replace("_", " ")}
            </div>
          </div>
          <CardTitle className="text-4xl md:text-5xl font-black text-slate-800 tracking-tighter mb-4">{test.title}</CardTitle>
          <CardDescription className="text-lg font-medium text-slate-500 max-w-2xl mx-auto">{test.description}</CardDescription>
        </CardHeader>
        <CardContent className="py-12 px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
            <div className="flex flex-col items-center p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100">
              <HelpCircle className="h-8 w-8 mb-3 text-blue-500" />
              <span className="text-2xl font-black text-slate-800">{test._count.questions}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Questions</span>
            </div>
            <div className="flex flex-col items-center p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100">
              <Trophy className="h-8 w-8 mb-3 text-yellow-500" />
              <span className="text-2xl font-black text-slate-800">{test.totalMarks}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Marks</span>
            </div>
            <div className="flex flex-col items-center p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100">
              <Clock className="h-8 w-8 mb-3 text-emerald-500" />
              <span className="text-2xl font-black text-slate-800">{test.duration}</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Minutes</span>
            </div>
            <div className="flex flex-col items-center p-6 bg-white rounded-[2rem] shadow-sm border border-slate-100">
              <CheckCircle2 className="h-8 w-8 mb-3 text-orange-500" />
              <span className="text-2xl font-black text-slate-800">1</span>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attempt</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="space-y-6">
              <h3 className="font-black text-xl text-slate-800 tracking-tight">Test Instructions</h3>
              <ul className="space-y-4 font-medium text-slate-500">
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>Total duration of the examination is {test.duration} minutes.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>The test will automatically submit when the timer expires.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <span>You can 'Mark for Review' any question to visit it later.</span>
                </li>
              </ul>
            </div>

            {test.pdfUrl && (
              <div className="p-8 bg-blue-50 rounded-[2.5rem] border-2 border-blue-100 flex flex-col items-center text-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-blue-500 flex items-center justify-center text-white mb-4 shadow-lg">
                  <FileText className="h-8 w-8" />
                </div>
                <h4 className="text-xl font-black text-blue-900 mb-2">Question Paper PDF</h4>
                <p className="text-sm font-medium text-blue-700/70 mb-6 px-4">Download the official question paper for offline practice.</p>
                <Button variant="secondary" className="w-full rounded-xl font-bold bg-white text-blue-600 hover:bg-blue-100 border-none shadow-md" asChild>
                   <a href={test.pdfUrl} target="_blank" rel="noopener noreferrer">
                     <Download className="mr-2 h-4 w-4" /> Download PDF
                   </a>
                </Button>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 justify-center pb-12 px-10">
          <Button size="lg" className="w-full max-w-md h-16 text-xl font-black rounded-2xl shadow-2xl shadow-primary/30 active:scale-[0.98] transition-all" asChild>
            <Link href={`/tests/${test.id}/start`}>Start Live Test</Link>
          </Button>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Best of luck for your examination!
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
