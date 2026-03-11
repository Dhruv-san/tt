"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getSubjects() {
  try {
    const subjects = await db.subject.findMany({
      orderBy: { name: 'asc' }
    });
    return JSON.parse(JSON.stringify(subjects));
  } catch (error) {
    console.error("Failed to fetch subjects:", error);
    return [];
  }
}

export async function createSubject(formData: FormData) {
  const name = (formData.get("name") as string).trim();
  const description = (formData.get("description") as string).trim();
  const icon = formData.get("icon") as string;
  const slug = name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');

  try {
    const subject = await db.subject.create({
      data: {
        name,
        description,
        icon,
        slug,
      },
    });
    revalidatePath("/admin/subjects");
    revalidatePath("/admin/tests/new");
    revalidatePath("/subjects");
    revalidatePath("/");
    return { success: true, subject: JSON.parse(JSON.stringify(subject)) };
  } catch (error) {
    console.error("Failed to create subject:", error);
    return { success: false, error: "Failed to create subject" };
  }
}

export async function deleteSubject(id: string) {
  try {
    await db.subject.delete({
      where: { id },
    });
    revalidatePath("/admin/subjects");
    revalidatePath("/admin/tests/new");
    revalidatePath("/subjects");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete subject:", error);
    return { success: false, error: "Failed to delete subject" };
  }
}
