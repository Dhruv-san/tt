import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle2, Clock, HelpCircle, Trophy } from "lucide-react";

export default async function TestDetailPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const test = await db.test.findUnique({
    where: { id },
    include: {
      _count: {
        select: { questions: true },
      },
    },
  });

  if (!test) notFound();

  return (
    <div className="container mx-auto py-10 max-w-4xl px-4">
      <Card>
        <CardHeader className="text-center border-b">
          <CardTitle className="text-3xl">{test.title}</CardTitle>
          <CardDescription>{test.category} | {test.type}</CardDescription>
        </CardHeader>
        <CardContent className="py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
            <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
              <HelpCircle className="h-6 w-6 mb-2 text-primary" />
              <span className="text-xl font-bold">{test._count.questions}</span>
              <span className="text-xs text-muted-foreground uppercase">Questions</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
              <Trophy className="h-6 w-6 mb-2 text-primary" />
              <span className="text-xl font-bold">{test.totalMarks}</span>
              <span className="text-xs text-muted-foreground uppercase">Marks</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
              <Clock className="h-6 w-6 mb-2 text-primary" />
              <span className="text-xl font-bold">{test.duration}</span>
              <span className="text-xs text-muted-foreground uppercase">Minutes</span>
            </div>
            <div className="flex flex-col items-center p-4 bg-muted rounded-lg">
              <CheckCircle2 className="h-6 w-6 mb-2 text-primary" />
              <span className="text-xl font-bold">1</span>
              <span className="text-xs text-muted-foreground uppercase">Attempt</span>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg">Instructions:</h3>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
              <li>This test has a time limit of {test.duration} minutes.</li>
              <li>The test will auto-submit once the time is up.</li>
              <li>Each question carries marks as specified.</li>
              <li>Do not refresh the page during the test.</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter className="flex justify-center pb-8">
          <Button size="lg" className="w-full max-w-md" asChild>
            <Link href={`/tests/${test.id}/start`}>Start Test</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
