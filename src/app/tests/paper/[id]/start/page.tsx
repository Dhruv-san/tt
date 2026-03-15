export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { TestInterface } from "./test-interface";
import { ErrorState } from "@/components/error-state";

export default async function StartTestPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    const { id } = await params;
    redirect(`/login?callbackUrl=/tests/paper/${id}/start`);
  }

  const { id } = await params;

  let test: any = null;
  try {
    const rawTest = await db.test.findUnique({
      where: { id },
      include: { questions: { orderBy: { createdAt: 'asc' } } },
    });

    if (rawTest) {
      test = JSON.parse(JSON.stringify(rawTest));
    }
  } catch (e) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="System Error" message="Failed to load examination environment." /></div>;
  }

  if (!test) notFound();
  if (test.questions.length === 0) {
    return <div className="min-h-screen gradient-bg flex items-center justify-center"><ErrorState title="Test Empty" message="This test doesn't have any questions yet." /></div>;
  }

  return <TestInterface test={test} userId={(session.user as any).id} />;
}
