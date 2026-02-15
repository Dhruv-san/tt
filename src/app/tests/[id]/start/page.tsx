import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { TestInterface } from "./test-interface";

export default async function StartTestPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    redirect("/login");
  }

  const { id } = await params;
  const test = await db.test.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!test) notFound();

  return (
    <div className="h-[calc(100vh-64px)] overflow-hidden">
      <TestInterface test={test} userId={(session.user as any).id} />
    </div>
  );
}
