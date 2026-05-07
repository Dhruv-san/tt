import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subdomain = searchParams.get("subdomain");

  if (!subdomain) {
    return new NextResponse("Subdomain required", { status: 400 });
  }

  try {
    const exists = await (db as any).institute.findUnique({
      where: { subdomain }
    });

    return NextResponse.json({ available: !exists });
  } catch (error) {
    return new NextResponse("Internal Error", { status: 500 });
  }
}
