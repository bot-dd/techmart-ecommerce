"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

interface Banner {
  id: number;
  title: string | null;
  subtitle: string | null;
  image: string;
  link: string | null;
}

export default function HeroSlider({ banners }: { banners: Banner[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  return (
    <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[450px] overflow-hidden rounded-xl">
      {banners.map((banner, idx) => (
        <div
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-700 ${idx === current ? "opacity-100" : "opacity-0"}`}
        >
          <img src={banner.image} alt={banner.title || ""} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-xl px-8 sm:px-12">
              {banner.title && <h2 className="text-2xl sm:text-4xl font-bold text-white mb-3">{banner.title}</h2>}
              {banner.subtitle && <p className="text-sm sm:text-base text-gray-200 mb-5 leading-relaxed">{banner.subtitle}</p>}
              {banner.link && (
                <Link href={banner.link} className="inline-block bg-primary text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors">
                  Shop Now →
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}
      {/* Dots */}
      {banners.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${idx === current ? "bg-white" : "bg-white/40"}`}
            />
          ))}
        </div>
      )}
      {/* Arrows */}
      {banners.length > 1 && (
        <>
          <button
            onClick={() => setCurrent((c) => (c - 1 + banners.length) % banners.length)}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-colors"
          >
            ‹
          </button>
          <button
            onClick={() => setCurrent((c) => (c + 1) % banners.length)}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/30 hover:bg-black/50 rounded-full flex items-center justify-center text-white transition-colors"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}
