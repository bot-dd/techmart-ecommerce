"use client";
import { useEffect, useState, use } from "react";
import ProductCard from "@/components/ProductCard";
import Link from "next/link";

interface Product {
  id: number;
  title: string;
  slug: string;
  originalPrice: string;
  salePrice: string | null;
  stock: number | null;
  images: string[] | null;
  flashSale: boolean | null;
  categoryName: string | null;
}

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest");
  const [categoryName, setCategoryName] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products?category=${slug}&sort=${sort}&limit=50`)
      .then((r) => r.json())
      .then((data) => {
        setProducts(data.products || []);
        if (data.products?.length > 0 && data.products[0].categoryName) {
          setCategoryName(data.products[0].categoryName);
        } else {
          setCategoryName(slug.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span>/</span>
        <span className="text-gray-900">{categoryName}</span>
      </nav>

      <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
        <h1 className="text-2xl font-bold text-gray-900">{categoryName}</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{products.length} products</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-xl h-64" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg mb-4">No products found in this category.</p>
          <Link href="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
