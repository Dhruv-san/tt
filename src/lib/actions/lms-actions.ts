"use server";

import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { LessonType } from "@prisma/client";

export async function createCourse(formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const slug = formData.get("slug") as string;
    const thumbnail = formData.get("thumbnail") as string;

    const course = await db.course.create({
      data: {
        title,
        description,
        slug,
        thumbnail: thumbnail || null,
      },
    });

    revalidatePath("/courses");
    revalidatePath("/admin/courses");
    return JSON.parse(JSON.stringify(course));
  } catch (error) {
    console.error("Error creating course:", error);
    throw new Error("Failed to create course");
  }
}

export async function addModule(courseId: string, title: string, order: number) {
  try {
    const module = await db.module.create({
      data: {
        courseId,
        title,
        order,
      },
    });

    revalidatePath(`/admin/courses/${courseId}`);
    return JSON.parse(JSON.stringify(module));
  } catch (error) {
    console.error("Error adding module:", error);
    throw new Error("Failed to add module");
  }
}

export async function addLesson(moduleId: string, title: string, content: string, type: LessonType, order: number) {
  try {
    const lesson = await db.lesson.create({
      data: {
        moduleId,
        title,
        content,
        type,
        order,
      },
    });

    const module = await db.module.findUnique({
      where: { id: moduleId },
      select: { courseId: true }
    });

    if (module) {
      revalidatePath(`/admin/courses/${module.courseId}`);
      revalidatePath(`/courses/${module.courseId}`);
    }

    return JSON.parse(JSON.stringify(lesson));
  } catch (error) {
    console.error("Error adding lesson:", error);
    throw new Error("Failed to add lesson");
  }
}

export async function enrollUser(courseId: string, userId: string) {
  try {
    const enrollment = await db.enrollment.create({
      data: {
        courseId,
        userId,
      },
    });

    revalidatePath(`/courses/${courseId}`);
    revalidatePath("/dashboard");
    return JSON.parse(JSON.stringify(enrollment));
  } catch (error) {
    console.error("Error enrolling user:", error);
    throw new Error("Failed to enroll user");
  }
}

export async function getCourses() {
  try {
    const courses = await db.course.findMany({
      where: { published: true },
      include: {
        _count: {
          select: { modules: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
    return JSON.parse(JSON.stringify(courses));
  } catch (error) {
    console.error("Error fetching courses:", error);
    return [];
  }
}

export async function getCourseBySlug(slug: string, userId?: string) {
  try {
    const course = await db.course.findUnique({
      where: { slug },
      include: {
        modules: {
          include: {
            lessons: {
              orderBy: { order: "asc" }
            }
          },
          orderBy: { order: "asc" }
        },
        enrollments: userId ? {
          where: { userId }
        } : false
      }
    });
    return JSON.parse(JSON.stringify(course));
  } catch (error) {
    console.error("Error fetching course by slug:", error);
    return null;
  }
}

export async function getLesson(lessonId: string) {
  try {
    const lesson = await db.lesson.findUnique({
      where: { id: lessonId },
      include: {
        module: {
          include: {
            course: true
          }
        }
      }
    });
    return JSON.parse(JSON.stringify(lesson));
  } catch (error) {
    console.error("Error fetching lesson:", error);
    return null;
  }
}
