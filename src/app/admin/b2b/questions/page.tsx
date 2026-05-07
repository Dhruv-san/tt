import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getCustomQuestions } from "@/lib/actions/custom-question-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Plus, FileSpreadsheet, Trash2 } from "lucide-react";

export default async function QuestionsPage() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'INSTITUTE_OWNER') redirect("/dashboard");

  const instituteId = (session.user as any).primaryInstituteId;
  const questions = await getCustomQuestions(instituteId);

  return (
    <div className="container mx-auto py-10 px-6 max-w-7xl">
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg">
              <BookOpen size={20} />
           </div>
           <div>
              <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Question Bank</h1>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{questions.length} Proprietary Questions</p>
           </div>
        </div>
        <div className="flex gap-3">
           <Button variant="outline" className="rounded-xl font-bold border-2">
              <FileSpreadsheet className="mr-2 h-4 w-4" /> BULK UPLOAD
           </Button>
           <Button className="rounded-xl font-black bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200">
              <Plus className="mr-2 h-4 w-4" /> ADD QUESTION
           </Button>
        </div>
      </div>

      <div className="space-y-6">
         {questions.map((q: any) => (
           <Card key={q.id} className="border-none shadow-xl rounded-[2rem] bg-white overflow-hidden border border-slate-50 group transition-all">
              <CardContent className="p-8">
                 <div className="flex justify-between items-start gap-8">
                    <div className="flex-1 space-y-4">
                       <div className="flex items-center gap-3">
                          <Badge className="bg-slate-100 text-slate-500 border-none font-black text-[10px] uppercase tracking-widest px-3 py-1">
                             {q.subject}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] font-black uppercase border-slate-100 text-slate-400">
                             {q.difficultyLevel}
                          </Badge>
                       </div>
                       <h3 className="text-xl font-bold text-slate-700 leading-relaxed">{q.questionText}</h3>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          {[q.optionA, q.optionB, q.optionC, q.optionD].map((opt, idx) => (
                            <div key={idx} className={`p-3 rounded-xl border ${q.correctOption === idx ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-100 text-slate-500'} text-xs font-medium`}>
                               {opt}
                            </div>
                          ))}
                       </div>
                    </div>
                    <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                       <Button variant="ghost" size="icon" className="text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl">
                          <Trash2 size={20} />
                       </Button>
                    </div>
                 </div>
              </CardContent>
           </Card>
         ))}

         {questions.length === 0 && (
           <div className="py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
              <BookOpen size={48} className="mx-auto text-slate-200 mb-6" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-sm italic">Your proprietary question bank is empty.</p>
              <p className="text-xs text-slate-300 mt-2">Upload your first set of questions to start creating custom tests.</p>
           </div>
         )}
      </div>
    </div>
  );
}
