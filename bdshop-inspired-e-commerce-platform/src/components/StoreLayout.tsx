"use client";
import { useEffect, useState, type ReactNode } from "react";
import TopBar from "./TopBar";
import Header from "./Header";
import Footer from "./Footer";

interface SiteSettings {
  site_name?: string;
  top_bar_text?: string;
  hotline?: string;
  email?: string;
  address?: string;
  facebook_url?: string;
  twitter_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  [key: string]: string | undefined;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  image: string | null;
}

export default function StoreLayout({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>({});
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/settings").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]).then(([s, c]) => {
      setSettings(s);
      setCategories(c);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {settings.top_bar_text && <TopBar text={settings.top_bar_text} />}
      <Header
        siteName={settings.site_name || "TechMart"}
        hotline={settings.hotline || ""}
        categories={categories}
      />
      <main className="flex-1">{children}</main>
      <Footer
        siteName={settings.site_name || "TechMart"}
        email={settings.email || ""}
        hotline={settings.hotline || ""}
        address={settings.address || ""}
        facebookUrl={settings.facebook_url || ""}
        twitterUrl={settings.twitter_url || ""}
        instagramUrl={settings.instagram_url || ""}
        youtubeUrl={settings.youtube_url || ""}
        categories={categories}
      />
    </div>
  );
}
