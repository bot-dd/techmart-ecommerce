"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, categories: 0, revenue: 0 });

  useEffect(() => {
    const token = getToken();
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    Promise.all([
      fetch("/api/products?limit=1").then((r) => r.json()),
      fetch("/api/orders", { headers }).then((r) => r.json()).catch(() => []),
      fetch("/api/categories").then((r) => r.json()),
    ]).then(([prods, ords, cats]) => {
      const ordersList = Array.isArray(ords) ? ords : [];
      const revenue = ordersList.reduce((sum: number, o: { total: string }) => sum + Number(o.total || 0), 0);
      setStats({
        products: prods.total || 0,
        orders: ordersList.length,
        categories: cats.length || 0,
        revenue,
      });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: "Total Products", value: stats.products, icon: "📦", color: "bg-blue-500" },
    { label: "Total Orders", value: stats.orders, icon: "🛒", color: "bg-green-500" },
    { label: "Categories", value: stats.categories, icon: "🏷️", color: "bg-purple-500" },
    { label: "Revenue", value: `৳${stats.revenue.toLocaleString()}`, icon: "💰", color: "bg-orange-500" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-gray-800 mb-6">Welcome to your Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-xl p-5 border shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                <span className="text-2xl">{card.icon}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 border">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Add Product", href: "/admin/products", icon: "➕" },
            { label: "View Orders", href: "/admin/orders", icon: "📋" },
            { label: "Site Settings", href: "/admin/settings", icon: "⚙️" },
            { label: "View Store", href: "/", icon: "🌐" },
          ].map((action) => (
            <a
              key={action.label}
              href={action.href}
              className="flex flex-col items-center gap-2 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
