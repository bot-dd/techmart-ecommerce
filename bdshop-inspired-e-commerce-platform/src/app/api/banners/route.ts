import { NextResponse } from "next/server";
import { db } from "@/db";
import { banners } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { asc, eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position");
    let query = db.select().from(banners).$dynamic();
    if (position) {
      query = query.where(eq(banners.position, position));
    }
    const result = await query.orderBy(asc(banners.sortOrder));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const result = await db.insert(banners).values(body).returning();
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
