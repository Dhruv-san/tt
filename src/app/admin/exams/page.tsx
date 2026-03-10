import { getExams } from "@/lib/actions/exam-actions";
import { ExamForm } from "./exam-form";
import { DeleteExamButton } from "./delete-exam-button";
import { Trophy } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminExamsPage() {
  const rawExams = await getExams();
  // Serialize
  const exams = JSON.parse(JSON.stringify(rawExams));

  return (
    <div className="container mx-auto py-10 px-4 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-2">Exam Management</h1>
          <p className="text-slate-500 font-medium">Manage competitive exams like UPSC, SSC, JEE, etc.</p>
        </div>
        <ExamForm />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam: any) => (
          <div key={exam.id} className="group bg-white p-6 rounded-[2rem] border-2 border-slate-50 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
               <DeleteExamButton id={exam.id} name={exam.name} />
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 group-hover:scale-110 transition-transform">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{exam.name}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{exam.slug}</p>
              </div>
            </div>
            <p className="text-slate-500 text-sm line-clamp-2 mb-4">{exam.description || "No description provided."}</p>
          </div>
        ))}

        {exams.length === 0 && (
          <div className="col-span-full py-20 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
            <Trophy className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-900">No exams yet</h3>
            <p className="text-slate-500">Create your first competitive exam to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
