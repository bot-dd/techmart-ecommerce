"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

interface Product {
  id: number;
  title: string;
  slug: string;
  originalPrice: string;
  salePrice: string | null;
  stock: number | null;
  categoryName: string | null;
  featured: boolean | null;
  flashSale: boolean | null;
  images: string[] | null;
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({
    title: "", originalPrice: "", salePrice: "", stock: "0",
    categoryId: "", description: "", images: "",
    specifications: "", tags: "", variants: "",
    featured: false, flashSale: false, flashSaleEnd: "",
  });

  const loadProducts = () => {
    fetch("/api/products?limit=100").then((r) => r.json()).then((data) => setProducts(data.products || [])).catch(() => {});
    fetch("/api/categories").then((r) => r.json()).then(setCategories).catch(() => {});
  };

  useEffect(() => { loadProducts(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", originalPrice: "", salePrice: "", stock: "0", categoryId: "", description: "", images: "", specifications: "", tags: "", variants: "", featured: false, flashSale: false, flashSaleEnd: "" });
    setShowModal(true);
  };

  const openEdit = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`);
    const full = await res.json();
    setEditing(product);
    setForm({
      title: full.title || "",
      originalPrice: full.originalPrice || "",
      salePrice: full.salePrice || "",
      stock: String(full.stock || 0),
      categoryId: String(full.categoryId || ""),
      description: full.description || "",
      images: (full.images || []).join("\n"),
      specifications: JSON.stringify(full.specifications || {}, null, 2),
      tags: (full.tags || []).join(", "),
      variants: JSON.stringify(full.variants || [], null, 2),
      featured: full.featured || false,
      flashSale: full.flashSale || false,
      flashSaleEnd: full.flashSaleEnd ? new Date(full.flashSaleEnd).toISOString().slice(0, 16) : "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const token = getToken();
    const body: Record<string, unknown> = {
      title: form.title,
      originalPrice: form.originalPrice,
      salePrice: form.salePrice || null,
      stock: parseInt(form.stock) || 0,
      categoryId: form.categoryId ? parseInt(form.categoryId) : null,
      description: form.description,
      images: form.images.split("\n").map((s) => s.trim()).filter(Boolean),
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
      flashSale: form.flashSale,
      flashSaleEnd: form.flashSaleEnd ? new Date(form.flashSaleEnd).toISOString() : null,
    };
    try { body.specifications = JSON.parse(form.specifications || "{}"); } catch { body.specifications = {}; }
    try { body.variants = JSON.parse(form.variants || "[]"); } catch { body.variants = []; }

    const url = editing ? `/api/products/${editing.id}` : "/api/products";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    setShowModal(false);
    loadProducts();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    const token = getToken();
    await fetch(`/api/products/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    loadProducts();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Products ({products.length})</h2>
        <button onClick={openNew} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark">
          + Add Product
        </button>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Product</th>
                <th className="text-left px-4 py-3 font-semibold">Category</th>
                <th className="text-left px-4 py-3 font-semibold">Price</th>
                <th className="text-left px-4 py-3 font-semibold">Stock</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-right px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded overflow-hidden flex-shrink-0">
                        {p.images && p.images[0] ? (
                          <img src={p.images[0]} alt="" className="w-full h-full object-cover" />
                        ) : <div className="w-full h-full flex items-center justify-center text-xs">📦</div>}
                      </div>
                      <span className="font-medium truncate max-w-xs">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{p.categoryName || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium">৳{Number(p.salePrice || p.originalPrice).toLocaleString()}</span>
                    {p.salePrice && <span className="text-gray-400 line-through text-xs ml-1">৳{Number(p.originalPrice).toLocaleString()}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${(p.stock || 0) > 0 ? "text-green-600" : "text-red-600"}`}>
                      {p.stock || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {p.featured && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Featured</span>}
                      {p.flashSale && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded">Flash</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(p)} className="text-blue-600 hover:text-blue-800 mr-3 text-xs font-medium">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800 text-xs font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl w-full max-w-2xl p-6 shadow-xl animate-slide-down">
            <h3 className="text-lg font-bold mb-4">{editing ? "Edit Product" : "Add New Product"}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Original Price *</label>
                <input value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sale Price</label>
                <input value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Stock</label>
                <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Image URLs (one per line)</label>
                <textarea value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary" placeholder="https://example.com/image1.jpg" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Specifications (JSON)</label>
                <textarea value={form.specifications} onChange={(e) => setForm({ ...form, specifications: e.target.value })} rows={4} className="w-full border rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary" placeholder='{"Display": "6.7 inch", "RAM": "8GB"}' />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tags (comma separated)</label>
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="samsung, phone, flagship" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Flash Sale End</label>
                <input type="datetime-local" value={form.flashSaleEnd} onChange={(e) => setForm({ ...form, flashSaleEnd: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Variants (JSON)</label>
                <textarea value={form.variants} onChange={(e) => setForm({ ...form, variants: e.target.value })} rows={3} className="w-full border rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary" placeholder='[{"name": "Color", "options": ["Black", "White"]}]' />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="rounded" />
                  Featured
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.flashSale} onChange={(e) => setForm({ ...form, flashSale: e.target.checked })} className="rounded" />
                  Flash Sale
                </label>
              </div>
            </div>
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <button onClick={handleSave} className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark">Save</button>
              <button onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
