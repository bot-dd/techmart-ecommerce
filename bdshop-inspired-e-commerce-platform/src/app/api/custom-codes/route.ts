import { NextResponse } from "next/server";
import { db } from "@/db";
import { customCodes } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { asc, eq } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position");
    const activeOnly = searchParams.get("active") === "true";

    let query = db.select().from(customCodes).$dynamic();
    if (position) {
      query = query.where(eq(customCodes.position, position));
    }
    if (activeOnly) {
      query = query.where(eq(customCodes.active, true));
    }
    const result = await query.orderBy(asc(customCodes.id));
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
    const result = await db.insert(customCodes).values(body).returning();
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
