import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST() {
  const testId = "cmna7k9490018c61q4ozqtzi2";
  const logs: string[] = [];

  try {
    // 1. Update Test Subject
    await db.test.update({
      where: { id: testId },
      data: { subject: "Customer Relationship Management" }
    });
    logs.push("Updated test subject to 'Customer Relationship Management'");

    // 2. Restore Question Options with precise provided data
    const questions = await db.question.findMany({
      where: { testId }
    });

    logs.push(`Found ${questions.length} questions for test ${testId}`);

    for (const q of questions) {
      let options: string[] = [];
      let correctOption = 0;

      const text = q.text || "";

      if (text.includes("Digital Economy")) {
        options = ["Re-intermediation", "Market Cannibalization", "Disintermediation", "Vertical Integration"];
        correctOption = 2;
      } else if (text.includes("Customer Equity")) {
        options = ["Value Equity", "Brand Equity", "Relationship Equity", "Retention Equity"];
        correctOption = 0;
      } else if (text.includes("Postponement Strategy") || text.includes("Postponement")) {
        options = ["Low demand uncertainty / High variety", "High demand certainty / Low variety", "High demand uncertainty / High variety", "Low demand uncertainty / Low variety"];
        correctOption = 2;
      } else if (text.includes("Stochastic Model") || text.includes("Stochastic")) {
        options = ["It assumes variables are fixed", "It excludes all human error", "It uses probability for random variables", "It relies solely on historical averages"];
        correctOption = 2;
      } else if (text.includes("John Dunlop") || text.includes("Dunlop Theory")) {
        options = ["Managers, Customers, and Owners", "Unions, Competitors, and Banks", "Management, Workers/Unions, and Government", "HR, Finance, and Marketing"];
        correctOption = 2;
      }

      if (options.length > 0) {
        await db.question.update({
          where: { id: q.id },
          data: { options, correctOption }
        });
        logs.push(`Updated question: ${text.substring(0, 30)}...`);
      } else {
        logs.push(`Skipped non-target question: ${text.substring(0, 30)}...`);
      }
    }

    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    console.error("Restoration error:", error);
    return NextResponse.json({ success: false, error: error.message, logs }, { status: 500 });
  }
}
