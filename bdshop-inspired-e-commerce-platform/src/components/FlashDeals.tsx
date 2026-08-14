"use client";
import { useState, useEffect } from "react";
import ProductCard from "./ProductCard";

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
}

export default function FlashDeals({ products }: { products: Product[] }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Use the earliest flash sale end time
    const endTimes = products
      .filter((p) => p.flashSaleEnd)
      .map((p) => new Date(p.flashSaleEnd!).getTime());
    const endTime = endTimes.length > 0 ? Math.min(...endTimes) : Date.now() + 86400000;

    const updateTimer = () => {
      const diff = Math.max(0, endTime - Date.now());
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    };
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [products]);

  if (products.length === 0) return null;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between mb-5 gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">⚡ Flash Deals</h2>
          <div className="flex gap-1.5">
            {[
              { label: "d", value: timeLeft.days },
              { label: "h", value: timeLeft.hours },
              { label: "m", value: timeLeft.minutes },
              { label: "s", value: timeLeft.seconds },
            ].map((t) => (
              <div key={t.label} className="bg-dark text-white text-center rounded px-2 py-1 min-w-[36px]">
                <span className="text-sm font-bold">{String(t.value).padStart(2, "0")}</span>
                <span className="text-[10px] block text-gray-400">{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
