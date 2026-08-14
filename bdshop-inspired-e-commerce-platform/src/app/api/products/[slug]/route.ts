import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    // Check if slug is numeric (ID) or string (slug)
    const isId = /^\d+$/.test(slug);
    const condition = isId ? eq(products.id, parseInt(slug)) : eq(products.slug, slug);

    const result = await db.select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      description: products.description,
      originalPrice: products.originalPrice,
      salePrice: products.salePrice,
      stock: products.stock,
      categoryId: products.categoryId,
      images: products.images,
      specifications: products.specifications,
      tags: products.tags,
      variants: products.variants,
      featured: products.featured,
      flashSale: products.flashSale,
      flashSaleEnd: products.flashSaleEnd,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      categoryName: categories.name,
      categorySlug: categories.slug,
    }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).where(condition).limit(1);

    if (result.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { slug } = await params;
    const body = await request.json();
    const isId = /^\d+$/.test(slug);
    const condition = isId ? eq(products.id, parseInt(slug)) : eq(products.slug, slug);
    const result = await db.update(products).set({ ...body, updatedAt: new Date() }).where(condition).returning();
    return NextResponse.json(result[0]);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { slug } = await params;
    const isId = /^\d+$/.test(slug);
    const condition = isId ? eq(products.id, parseInt(slug)) : eq(products.slug, slug);
    await db.delete(products).where(condition);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
