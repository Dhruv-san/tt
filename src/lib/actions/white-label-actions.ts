"use server";

import { db } from "@/lib/db";

export async function getWhiteLabelData(subdomain: string) {
  if (!subdomain || subdomain === "www") return null;

  try {
    const institute = await (db as any).institute.findUnique({
      where: { subdomain },
      select: {
        displayName: true,
        logoUrl: true,
        primaryColor: true,
        secondaryColor: true
      }
    });

    return institute;
  } catch (error) {
    console.error("WHITE_LABEL_FETCH_ERROR", error);
    return null;
  }
}
