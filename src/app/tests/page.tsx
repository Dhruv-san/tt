export const dynamic = "force-dynamic";
import { db } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ExamCategory, TestType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";

export default async function TestsPage({
  searchParams,
}: {
  searchParams: { category?: string; type?: string };
}) {
  const { category, type } = await searchParams;

  const tests = await db.test.findMany({
    where: {
      ...(category ? { category: category as ExamCategory } : {}),
      ...(type ? { type: type as TestType } : {}),
    },
    include: {
      _count: {
        select: { questions: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Available Tests</h1>
          <p className="text-muted-foreground">Select a test to start your preparation</p>
        </div>

        <div className="flex flex-wrap gap-2">
           <Button variant={!category ? "default" : "outline"} asChild size="sm">
             <Link href="/tests">All</Link>
           </Button>
           {Object.values(ExamCategory).map((cat) => (
             <Button
               key={cat}
               variant={category === cat ? "default" : "outline"}
               asChild
               size="sm"
             >
               <Link href={`/tests?category=${cat}`}>{cat}</Link>
             </Button>
           ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tests.map((test) => (
          <Card key={test.id} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <Badge variant="secondary">{test.type.replace("_", " ")}</Badge>
                <span className="text-xs text-muted-foreground">{test.duration} mins</span>
              </div>
              <CardTitle className="line-clamp-1">{test.title}</CardTitle>
              <CardDescription className="line-clamp-2">{test.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="flex justify-between text-sm">
                <span>{test._count.questions} Questions</span>
                <span>{test.totalMarks} Marks</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" asChild>
                <Link href={`/tests/${test.id}`}>Take Test</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
        {tests.length === 0 && (
          <div className="col-span-full text-center py-20 border rounded-lg bg-muted/20">
            <p className="text-muted-foreground">No tests found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
