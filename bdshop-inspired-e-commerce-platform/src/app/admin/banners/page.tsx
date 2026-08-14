"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

interface Banner {
  id: number;
  title: string | null;
  subtitle: string | null;
  image: string;
  link: string | null;
  position: string;
  sortOrder: number | null;
  active: boolean | null;
}

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState({ title: "", subtitle: "", image: "", link: "", position: "hero", sortOrder: "0", active: true });

  const load = () => {
    fetch("/api/banners").then((r) => r.json()).then(setBanners).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ title: "", subtitle: "", image: "", link: "", position: "hero", sortOrder: "0", active: true });
    setShowModal(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({
      title: b.title || "",
      subtitle: b.subtitle || "",
      image: b.image,
      link: b.link || "",
      position: b.position,
      sortOrder: String(b.sortOrder || 0),
      active: b.active !== false,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const token = getToken();
    const url = editing ? `/api/banners/${editing.id}` : "/api/banners";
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
    if (!confirm("Delete this banner?")) return;
    const token = getToken();
    await fetch(`/api/banners/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Banners ({banners.length})</h2>
        <button onClick={openNew} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark">+ Add Banner</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {banners.map((b) => (
          <div key={b.id} className="bg-white rounded-xl border overflow-hidden">
            <div className="relative h-40 bg-gray-100">
              <img src={b.image} alt={b.title || ""} className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded capitalize">{b.position}</span>
              {!b.active && <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded">Inactive</span>}
            </div>
            <div className="p-4">
              <h3 className="font-medium text-sm">{b.title || "(No title)"}</h3>
              <p className="text-xs text-gray-500 mt-1">Order: {b.sortOrder}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => openEdit(b)} className="text-blue-600 text-xs font-medium hover:underline">Edit</button>
                <button onClick={() => handleDelete(b.id)} className="text-red-600 text-xs font-medium hover:underline">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl w-full max-w-md p-6 shadow-xl animate-slide-down">
            <h3 className="text-lg font-bold mb-4">{editing ? "Edit Banner" : "Add Banner"}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Subtitle</label>
                <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Image URL *</label>
                <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Link URL</label>
                <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
                  <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary">
                    <option value="hero">Hero Slider</option>
                    <option value="sidebar">Sidebar</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="rounded" />
                Active
              </label>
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
