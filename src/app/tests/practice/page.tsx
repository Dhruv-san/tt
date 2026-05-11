import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { redirect } from "next/navigation";
import { getRemedialPractice } from "@/lib/actions/remedial-actions";
import { PracticeInterface } from "./practice-interface";

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ tagId?: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) redirect("/login");

  const { tagId } = await searchParams;
  if (!tagId) redirect("/dashboard");

  const questions = await getRemedialPractice((session.user as any).id, tagId, 15);

  return (
    <Suspense fallback={
      <div className="container mx-auto py-20 px-6 text-center">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Generating Adaptive Practice Session...</p>
      </div>
    }>
      <PracticeInterface
        questions={questions}
        tagId={tagId}
        userId={(session.user as any).id}
      />
    </Suspense>
  );
}
