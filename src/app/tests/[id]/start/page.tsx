import { db } from "@/lib/db";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { TestInterface } from "./test-interface";
import { getPresignedUrl } from "@/lib/s3";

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

  // Generate presigned URLs for all questions in the test
  const questionsWithUrls = await Promise.all(
    test.questions.map(async (q) => {
      const presignedUrl = await getPresignedUrl(q.imageUrl);
      return {
        ...q,
        imageUrl: presignedUrl, // Replace key with temporary URL
      };
    })
  );

  const testWithUrls = {
    ...test,
    questions: questionsWithUrls,
  };

  return (
    <div className="h-screen overflow-hidden">
      <TestInterface test={testWithUrls} userId={(session.user as any).id} />
    </div>
  );
}
