export const dynamic = "force-dynamic";
import { getTopicPractice } from "@/lib/actions/test-actions";
import { PracticeInterface } from "./practice-interface";
import { notFound, redirect } from "next/navigation";
import { ErrorState } from "@/components/error-state";

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ topic: string }> }) {
  const { topic } = await searchParams;

  if (!topic) {
    redirect("/subjects");
  }

  let decodedTopic = "";
  try {
    decodedTopic = decodeURIComponent(topic);
  } catch (e) {
    console.error("Malformed URI in practice topic:", topic);
    decodedTopic = topic.replace(/%/g, ""); // Brutal fallback if malformed
  }

  let questions: any[] = [];
  try {
    questions = await getTopicPractice(decodedTopic, 15);
  } catch (e) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <ErrorState title="System Error" message="Failed to load practice environment." />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center p-12 bg-white rounded-[4rem] shadow-2xl max-w-lg">
           <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <span className="text-4xl text-slate-300">?</span>
           </div>
           <h2 className="text-3xl font-black text-slate-800 uppercase tracking-tighter mb-4">No Questions Found</h2>
           <p className="text-slate-500 font-bold mb-8 italic">We could not find any questions for "{decodedTopic}" in our database yet.</p>
           <a href="/subjects" className="px-10 py-5 bg-primary text-white font-black rounded-2xl uppercase tracking-widest text-xs inline-block">Try Another Subject</a>
        </div>
      </div>
    );
  }

  return <PracticeInterface questions={questions} topic={decodedTopic} />;
}
