import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { authenticateAdmin } from "@/lib/auth";
import { desc, eq, ilike, or, asc, sql } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const flashSale = searchParams.get("flashSale");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");
    const sort = searchParams.get("sort") || "newest";

    let query = db.select({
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
    }).from(products).leftJoin(categories, eq(products.categoryId, categories.id)).$dynamic();

    const conditions = [];
    if (search) {
      conditions.push(or(ilike(products.title, `%${search}%`), ilike(products.description, `%${search}%`)));
    }
    if (category) {
      conditions.push(eq(categories.slug, category));
    }
    if (featured === "true") {
      conditions.push(eq(products.featured, true));
    }
    if (flashSale === "true") {
      conditions.push(eq(products.flashSale, true));
    }

    if (conditions.length > 0) {
      for (const cond of conditions) {
        if (cond) query = query.where(cond);
      }
    }

    const orderBy = sort === "price_asc" ? asc(products.originalPrice)
      : sort === "price_desc" ? desc(products.originalPrice)
      : desc(products.createdAt);

    const result = await query.orderBy(orderBy).limit(limit).offset(offset);

    const countResult = await db.select({ count: sql<number>`count(*)` }).from(products);
    const total = Number(countResult[0].count);

    return NextResponse.json({ products: result, total });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = authenticateAdmin(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const slug = body.slug || body.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const result = await db.insert(products).values({ ...body, slug }).returning();
    return NextResponse.json(result[0]);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
