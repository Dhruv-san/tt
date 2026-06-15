import { getLesson } from "@/lib/actions/lms-actions";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Layout,
  MessageSquare,
  Play,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export default async function LessonPlayerPage({
  params
}: {
  params: { slug: string; lessonId: string }
}) {
  const lesson = await getLesson(params.lessonId);

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center">
          <h1 className="text-4xl font-black text-slate-900 uppercase">Lesson Not Found</h1>
          <Button asChild className="mt-6 rounded-2xl font-black uppercase tracking-widest px-8 h-14">
            <Link href={`/courses/${params.slug}`}>Back to Course</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col pt-16">
      {/* Top Bar */}
      <div className="h-16 border-b border-slate-100 flex items-center justify-between px-6 bg-white/80 backdrop-blur-md sticky top-16 z-20">
        <div className="flex items-center gap-4">
          <Link href={`/courses/${params.slug}`} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
            <ChevronLeft size={20} className="text-slate-600" />
          </Link>
          <div>
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
              {lesson.module.course.title} / {lesson.module.title}
            </div>
            <h1 className="text-sm font-black text-slate-900 uppercase tracking-tight">{lesson.title}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" className="hidden md:flex rounded-xl border-slate-200 font-black text-[10px] uppercase tracking-widest h-10 px-4">
              Resources
           </Button>
           <Button className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest h-10 px-6">
              Next Lesson <ChevronRight size={14} className="ml-1" />
           </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-8rem)]">
        {/* Main Player Area */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-6 md:p-12">
          <div className="max-w-4xl mx-auto space-y-12">
            {lesson.videoUrl ? (
              <div className="aspect-video bg-black rounded-[2.5rem] shadow-2xl overflow-hidden relative group">
                <div className="absolute inset-0 flex items-center justify-center">
                   <Play size={64} className="text-white fill-current opacity-40 group-hover:opacity-80 transition-opacity" />
                </div>
                {/* Video implementation would go here */}
              </div>
            ) : (
               <div className="aspect-video bg-slate-200 rounded-[2.5rem] flex items-center justify-center text-slate-400">
                  <Play size={64} className="opacity-20" />
               </div>
            )}

            <div className="space-y-8 bg-white p-10 md:p-16 rounded-[3.5rem] shadow-sm border border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                 <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none font-black text-[10px] uppercase tracking-[0.2em] px-4 py-1.5 rounded-full">
                    {lesson.type}
                 </Badge>
                 <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">12 Minute Read</span>
              </div>
              <h2 className="text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
                {lesson.title}
              </h2>
              <div className="prose prose-slate max-w-none prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight prose-p:text-slate-600 prose-p:font-medium prose-p:leading-relaxed">
                {lesson.content || "Content is being loaded by our AI curators..."}
              </div>
            </div>
          </div>
        </div>

        {/* AI Tutor Side Panel */}
        <div className="w-96 border-l border-slate-100 bg-white hidden lg:flex flex-col">
           <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                 <BrainCircuit className="h-5 w-5 text-emerald-600" />
                 <span className="font-black text-xs uppercase tracking-widest">AI Personal Tutor</span>
              </div>
              <Badge className="bg-emerald-50 text-emerald-600 border-emerald-100 font-black text-[9px] uppercase">Online</Badge>
           </div>

           <ScrollArea className="flex-1 p-6">
              <div className="space-y-6">
                 <div className="bg-emerald-50 p-5 rounded-[2rem] rounded-tl-none border border-emerald-100 relative">
                    <div className="absolute -left-2 top-0 text-emerald-100">
                       <Sparkles size={16} fill="currentColor" />
                    </div>
                    <p className="text-xs font-bold text-emerald-900 leading-relaxed">
                       Hello! I'm your AI tutor for this course. Having trouble with "{lesson.title}"? Ask me anything about the concepts we just covered.
                    </p>
                 </div>

                 <div className="space-y-4">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Suggested Questions</h4>
                    <div className="space-y-2">
                       {[
                         "Can you summarize the main points?",
                         "Explain the core concept like I'm five.",
                         "How does this relate to the previous module?"
                       ].map((q, i) => (
                         <button key={i} className="w-full text-left p-4 bg-slate-50 hover:bg-emerald-50 rounded-2xl border border-slate-100 hover:border-emerald-200 transition-all text-xs font-bold text-slate-600 group">
                            {q} <ChevronRight size={12} className="inline ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                         </button>
                       ))}
                    </div>
                 </div>
              </div>
           </ScrollArea>

           <div className="p-6 border-t border-slate-100">
              <div className="relative">
                 <input
                   type="text"
                   placeholder="Ask a question..."
                   className="w-full bg-slate-50 border-none rounded-2xl pl-5 pr-12 py-4 text-xs font-bold focus:ring-2 focus:ring-emerald-500 transition-all"
                 />
                 <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-slate-900 text-white rounded-xl hover:bg-emerald-600 transition-colors">
                    <MessageSquare size={16} />
                 </button>
              </div>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-4 text-center">
                 Powered by ScoreVault Intelligence Engine
              </p>
           </div>
        </div>
      </div>
    </div>
  );
}
