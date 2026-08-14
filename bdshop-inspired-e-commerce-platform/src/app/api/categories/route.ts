import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { asc } from "drizzle-orm";

export async function GET() {
  try {
    const cats = await db.select().from(categories).orderBy(asc(categories.sortOrder));
    return NextResponse.json(cats);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const result = await db.insert(categories).values({ ...body, slug }).returning();
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
