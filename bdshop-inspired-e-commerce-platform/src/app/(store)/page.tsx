"use client";
import { useEffect, useState } from "react";
import HeroSlider from "@/components/HeroSlider";
import FlashDeals from "@/components/FlashDeals";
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
  flashSaleEnd: string | null;
  featured: boolean | null;
  categoryName: string | null;
}

interface Banner {
  id: number;
  title: string | null;
  subtitle: string | null;
  image: string;
  link: string | null;
  position: string;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

export default function HomePage() {
  const [heroBanners, setHeroBanners] = useState<Banner[]>([]);
  const [sidebarBanners, setSidebarBanners] = useState<Banner[]>([]);
  const [flashProducts, setFlashProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/banners?position=hero").then((r) => r.json()),
      fetch("/api/banners?position=sidebar").then((r) => r.json()),
      fetch("/api/products?flashSale=true&limit=10").then((r) => r.json()),
      fetch("/api/products?featured=true&limit=10").then((r) => r.json()),
      fetch("/api/products?limit=20").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]).then(([hero, sidebar, flash, feat, all, cats]) => {
      setHeroBanners(hero);
      setSidebarBanners(sidebar);
      setFlashProducts(flash.products || []);
      setFeaturedProducts(feat.products || []);
      setAllProducts(all.products || []);
      setCategories(cats);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="animate-pulse space-y-8">
          <div className="h-[400px] bg-gray-200 rounded-xl" />
          <div className="grid grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => <div key={i} className="h-64 bg-gray-200 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Hero Section */}
      <div className="flex gap-4">
        <div className="flex-1">
          <HeroSlider banners={heroBanners} />
        </div>
        {sidebarBanners.length > 0 && (
          <div className="hidden lg:flex flex-col gap-4 w-[280px]">
            {sidebarBanners.slice(0, 2).map((b) => (
              <Link key={b.id} href={b.link || "#"} className="block rounded-xl overflow-hidden group flex-1">
                <div className="relative h-full">
                  <img src={b.image} alt={b.title || ""} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    {b.title && <h3 className="text-white font-bold text-sm">{b.title}</h3>}
                    {b.subtitle && <p className="text-gray-200 text-xs mt-1">{b.subtitle}</p>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Features */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        {[
          { icon: "🚚", title: "Free Shipping", desc: "On orders ৳5,000+" },
          { icon: "🔄", title: "7-Day Returns", desc: "Easy return policy" },
          { icon: "🔒", title: "Secure Payment", desc: "100% secure checkout" },
          { icon: "📞", title: "24/7 Support", desc: "Dedicated support" },
        ].map((f) => (
          <div key={f.title} className="bg-white rounded-xl p-4 flex items-center gap-3 border border-gray-100">
            <span className="text-2xl">{f.icon}</span>
            <div>
              <h4 className="text-sm font-semibold text-gray-900">{f.title}</h4>
              <p className="text-xs text-gray-500">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Categories */}
      <section className="mt-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">🏷️ Shop by Category</h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
          {categories.map((cat) => (
            <Link key={cat.id} href={`/category/${cat.slug}`} className="bg-white rounded-xl p-3 text-center hover:shadow-md hover:border-primary border border-gray-100 transition-all group">
              <span className="text-3xl block mb-2">{cat.image || "📦"}</span>
              <span className="text-xs font-medium text-gray-700 group-hover:text-primary">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Deals */}
      <FlashDeals products={flashProducts} />

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">⭐ Featured Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* All Products */}
      <section className="mt-8 mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-5">🛍️ All Products</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {allProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
