"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getExams() {
  const exams = await db.exam.findMany({
    orderBy: { createdAt: "desc" },
  });
  return JSON.parse(JSON.stringify(exams));
}

export async function createExam(formData: FormData) {
  const name = (formData.get("name") as string).trim();
  const description = (formData.get("description") as string).trim();
  const slug = name.toLowerCase().replace(/\s+/g, "-");

  const exam = await db.exam.create({
    data: {
      name,
      description,
      slug,
    },
  });

  revalidatePath("/admin/exams");
  revalidatePath("/admin/tests/new");
  revalidatePath("/tests");
  revalidatePath("/pyqs");
  revalidatePath("/");
  return JSON.parse(JSON.stringify(exam));
}

export async function deleteExam(id: string) {
  await db.exam.delete({
    where: { id },
  });

  revalidatePath("/admin/exams");
  revalidatePath("/admin/tests/new");
  revalidatePath("/tests");
  revalidatePath("/pyqs");
  revalidatePath("/");
}
