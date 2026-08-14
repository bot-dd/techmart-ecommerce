import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const isOrderNumber = id.startsWith("ORD-");
    const condition = isOrderNumber ? eq(orders.orderNumber, id) : eq(orders.id, parseInt(id));
    const result = await db.select().from(orders).where(condition).limit(1);
    if (result.length === 0) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await db.update(orders).set({ ...body, updatedAt: new Date() }).where(eq(orders.id, parseInt(id))).returning();
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
