import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { TestInterface } from "./test-interface";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default async function StartTestPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const { id } = await params;

  let test = null;
  let error = null;

  try {
    test = await db.test.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
  } catch (e) {
    console.error("DB Error:", e);
    error = "Failed to load test questions. Please check your connection.";
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen gradient-bg p-6">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl text-center max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Error</h1>
          <p className="text-slate-500 mb-8">{error}</p>
          <Button className="w-full" asChild><Link href="/tests">Back to Tests</Link></Button>
        </div>
      </div>
    );
  }

  if (!test) notFound();

  return (
    <div className="h-screen overflow-hidden">
      <TestInterface test={test} userId={(session.user as any).id} />
    </div>
  );
}
