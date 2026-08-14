"use client";
import Link from "next/link";
import { addToCart } from "@/store/cart";

interface Product {
  id: number;
  title: string;
  slug: string;
  originalPrice: string;
  salePrice: string | null;
  stock: number | null;
  images: string[] | null;
  flashSale?: boolean | null;
}

export default function ProductCard({ product }: { product: Product }) {
  const price = Number(product.salePrice || product.originalPrice);
  const origPrice = Number(product.originalPrice);
  const discount = product.salePrice ? Math.round(((origPrice - price) / origPrice) * 100) : 0;
  const inStock = (product.stock ?? 0) > 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    addToCart({
      productId: product.id,
      title: product.title,
      price,
      originalPrice: origPrice,
      quantity: 1,
      image: product.images?.[0] || "",
      slug: product.slug,
    });
  };

  return (
    <Link href={`/products/${product.slug}`} className="group block bg-white rounded-xl border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 overflow-hidden">
      <div className="relative aspect-square bg-gray-50 overflow-hidden">
        {product.images && product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-6xl">📦</div>
        )}
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
            -{discount}%
          </span>
        )}
        {product.flashSale && (
          <span className="absolute top-2 right-2 bg-accent text-white text-xs font-bold px-2 py-1 rounded animate-pulse-badge">
            ⚡ Flash
          </span>
        )}
        {!inStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-gray-800 font-bold px-4 py-2 rounded text-sm">Out of Stock</span>
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <h3 className="text-sm font-medium text-gray-800 line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
          {product.title}
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-base font-bold text-primary">৳{price.toLocaleString()}</span>
          {discount > 0 && (
            <span className="text-xs text-gray-400 line-through">৳{origPrice.toLocaleString()}</span>
          )}
        </div>
        <button
          onClick={handleAddToCart}
          disabled={!inStock}
          className="mt-3 w-full py-2 text-sm font-semibold rounded-lg transition-colors bg-primary/10 text-primary hover:bg-primary hover:text-white disabled:bg-gray-100 disabled:text-gray-400"
        >
          {inStock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </Link>
  );
}
