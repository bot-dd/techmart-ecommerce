"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

interface Category {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  sortOrder: number | null;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", slug: "", image: "", sortOrder: "0" });

  const load = () => {
    fetch("/api/categories").then((r) => r.json()).then(setCategories).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", slug: "", image: "", sortOrder: "0" });
    setShowModal(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, slug: cat.slug, image: cat.image || "", sortOrder: String(cat.sortOrder || 0) });
    setShowModal(true);
  };

  const handleSave = async () => {
    const token = getToken();
    const url = editing ? `/api/categories/${editing.id}` : "/api/categories";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ ...form, sortOrder: parseInt(form.sortOrder) || 0 }),
    });
    setShowModal(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    const token = getToken();
    await fetch(`/api/categories/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Categories ({categories.length})</h2>
        <button onClick={openNew} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark">+ Add Category</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div key={cat.id} className="bg-white rounded-xl p-4 border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{cat.image || "📁"}</span>
              <div>
                <h3 className="font-medium text-gray-900">{cat.name}</h3>
                <p className="text-xs text-gray-500">/{cat.slug} · Order: {cat.sortOrder}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openEdit(cat)} className="text-blue-600 text-xs font-medium hover:underline">Edit</button>
              <button onClick={() => handleDelete(cat.id)} className="text-red-600 text-xs font-medium hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl w-full max-w-md p-6 shadow-xl animate-slide-down">
            <h3 className="text-lg font-bold mb-4">{editing ? "Edit Category" : "Add Category"}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Slug</label>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="auto-generated if empty" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Image / Emoji</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="📱 or image URL" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Sort Order</label>
                <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={handleSave} className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark">Save</button>
              <button onClick={() => setShowModal(false)} className="px-6 py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
