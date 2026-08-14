"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getCart, getCartCount } from "@/store/cart";
import CartDrawer from "./CartDrawer";

interface Category {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

interface HeaderProps {
  siteName: string;
  hotline: string;
  categories: Category[];
}

export default function Header({ siteName, hotline, categories }: HeaderProps) {
  const [cartCount, setCartCount] = useState(0);
  const [showCart, setShowCart] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ id: number; title: string; slug: string; salePrice: string | null; originalPrice: string; images: string[] | null }>>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const updateCart = () => setCartCount(getCartCount(getCart()));
    updateCart();
    window.addEventListener("cart-updated", updateCart);
    return () => window.removeEventListener("cart-updated", updateCart);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (query.length < 2) {
      setShowSearch(false);
      setSearchResults([]);
      return;
    }
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(query)}&limit=8`);
        const data = await res.json();
        setSearchResults(data.products || []);
        setShowSearch(true);
      } catch { /* ignore */ }
    }, 300);
  };

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-40">
        {/* Main Header */}
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            {/* Mobile menu button */}
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden text-gray-700">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="text-xl font-bold text-gray-900 hidden sm:block">{siteName}</span>
            </Link>

            {/* Search Bar */}
            <div className="flex-1 max-w-2xl relative" ref={searchRef}>
              <div className="flex">
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 border-2 border-gray-200 rounded-l-lg focus:border-primary focus:outline-none text-sm"
                />
                <button className="bg-primary text-white px-5 rounded-r-lg hover:bg-primary-dark transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>
              </div>
              {/* Search results dropdown */}
              {showSearch && searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-b-lg shadow-xl z-50 max-h-96 overflow-y-auto animate-slide-down">
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/products/${p.slug}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0"
                      onClick={() => { setShowSearch(false); setSearchQuery(""); }}
                    >
                      <div className="w-12 h-12 bg-gray-100 rounded flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-gray-400 text-xs">No img</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{p.title}</p>
                        <p className="text-sm font-bold text-primary">
                          ৳{Number(p.salePrice || p.originalPrice).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <a href={`tel:${hotline}`} className="hidden md:flex items-center gap-2 text-sm text-gray-600 hover:text-primary">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="font-medium">{hotline}</span>
              </a>

              <button
                onClick={() => setShowCart(true)}
                className="relative flex items-center gap-1 text-gray-700 hover:text-primary transition-colors"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse-badge">
                    {cartCount}
                  </span>
                )}
                <span className="hidden sm:block text-sm font-medium">Cart</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Nav */}
        <nav className="bg-dark text-white hidden lg:block">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center">
              <div
                className="relative"
                onMouseEnter={() => setShowMegaMenu(true)}
                onMouseLeave={() => setShowMegaMenu(false)}
              >
                <button className="flex items-center gap-2 bg-primary px-5 py-3 font-medium text-sm hover:bg-primary-dark transition-colors">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                  All Categories
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showMegaMenu && (
                  <div className="absolute top-full left-0 bg-white text-gray-800 shadow-xl rounded-b-lg min-w-[250px] z-50 animate-slide-down">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 hover:text-primary border-b border-gray-100 last:border-0 transition-colors"
                      >
                        <span className="text-xl">{cat.image}</span>
                        <span className="text-sm font-medium">{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 ml-2">
                <Link href="/" className="px-4 py-3 text-sm font-medium hover:text-primary-light transition-colors">Home</Link>
                {categories.slice(0, 6).map((cat) => (
                  <Link key={cat.id} href={`/category/${cat.slug}`} className="px-3 py-3 text-sm font-medium hover:text-primary-light transition-colors whitespace-nowrap">
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t shadow-lg animate-slide-down">
            <div className="py-2">
              <Link href="/" className="block px-4 py-2.5 text-sm font-medium hover:bg-gray-50" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-gray-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span>{cat.image}</span>
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <CartDrawer open={showCart} onClose={() => setShowCart(false)} />
    </>
  );
}
