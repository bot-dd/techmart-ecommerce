"use client";
import Link from "next/link";

interface FooterProps {
  siteName: string;
  email: string;
  hotline: string;
  address: string;
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  categories: { name: string; slug: string }[];
}

export default function Footer(props: FooterProps) {
  return (
    <footer className="bg-dark text-gray-300">
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <span className="text-white font-bold text-sm">T</span>
              </div>
              <h3 className="text-white font-bold text-lg">{props.siteName}</h3>
            </div>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Your one-stop shop for the latest tech gadgets, smartphones, laptops, and accessories at the best prices.
            </p>
            <div className="flex gap-3">
              {props.facebookUrl && (
                <a href={props.facebookUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                  <span className="text-sm">f</span>
                </a>
              )}
              {props.twitterUrl && (
                <a href={props.twitterUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                  <span className="text-sm">𝕏</span>
                </a>
              )}
              {props.instagramUrl && (
                <a href={props.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                  <span className="text-sm">ig</span>
                </a>
              )}
              {props.youtubeUrl && (
                <a href={props.youtubeUrl} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-gray-700 rounded-full flex items-center justify-center hover:bg-primary transition-colors">
                  <span className="text-sm">▶</span>
                </a>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Categories</h3>
            <ul className="space-y-2">
              {props.categories.slice(0, 8).map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/category/${cat.slug}`} className="text-sm text-gray-400 hover:text-white transition-colors">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/category/smartphones" className="text-sm text-gray-400 hover:text-white transition-colors">Shop</Link></li>
              <li><Link href="/checkout" className="text-sm text-gray-400 hover:text-white transition-colors">Cart</Link></li>
              <li><Link href="/track-order" className="text-sm text-gray-400 hover:text-white transition-colors">Track Order</Link></li>
              <li><Link href="/policies" className="text-sm text-gray-400 hover:text-white transition-colors">Policies</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-primary mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-sm text-gray-400">{props.address}</p>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href={`tel:${props.hotline}`} className="text-sm text-gray-400 hover:text-white">{props.hotline}</a>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href={`mailto:${props.email}`} className="text-sm text-gray-400 hover:text-white">{props.email}</a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center">
          <p className="text-sm text-gray-500">© {new Date().getFullYear()} {props.siteName}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
