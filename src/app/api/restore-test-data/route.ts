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

    // 2. Restore Question Options
    const questions = await db.question.findMany({
      where: { testId }
    });

    logs.push(`Found ${questions.length} questions for test ${testId}`);

    for (const q of questions) {
      let options: string[] = [];
      let correctOption = 0;

      const text = q.text || "";

      if (text.includes("Digital Economy")) {
        options = ["Re-intermediation", "Channel integration", "Disintermediation", "Supply chain outsourcing"];
        correctOption = 2;
      } else if (text.includes("Customer Equity")) {
        options = ["Value Equity", "Brand Equity", "Relationship Equity", "Retention Equity"];
        correctOption = 0;
      } else if (text.includes("Postponement Strategy")) {
        options = ["Stable demand and low variety", "Mass production with certain demand", "High product variety and uncertain demand", "Perishable goods with local markets"];
        correctOption = 2;
      } else if (text.includes("Stochastic Model")) {
        options = ["Linear Model", "Deterministic Model", "Stochastic Model", "Static Model"];
        correctOption = 2;
      } else if (text.includes("John Dunlop")) {
        options = ["Management, Employees, and Customers", "Suppliers, Producers, and Consumers", "Managers, Workers (Unions), and Government agencies", "Investors, Boards, Directors, and Regulators"];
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
