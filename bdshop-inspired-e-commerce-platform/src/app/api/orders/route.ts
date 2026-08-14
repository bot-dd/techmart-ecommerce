import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { desc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export async function GET(request: Request) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await db.select().from(orders).orderBy(desc(orders.createdAt));
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderNumber = "ORD-" + uuidv4().split("-")[0].toUpperCase();
    const result = await db.insert(orders).values({
      ...body,
      orderNumber,
      status: "pending",
    }).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
