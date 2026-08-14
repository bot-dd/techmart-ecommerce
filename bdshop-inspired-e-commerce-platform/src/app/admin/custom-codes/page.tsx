"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

interface CustomCode {
  id: number;
  name: string;
  position: string;
  code: string;
  active: boolean | null;
}

export default function AdminCustomCodesPage() {
  const [codes, setCodes] = useState<CustomCode[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<CustomCode | null>(null);
  const [form, setForm] = useState({ name: "", position: "head", code: "", active: true });

  const load = () => {
    fetch("/api/custom-codes").then((r) => r.json()).then(setCodes).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing(null);
    setForm({ name: "", position: "head", code: "", active: true });
    setShowModal(true);
  };

  const openEdit = (c: CustomCode) => {
    setEditing(c);
    setForm({ name: c.name, position: c.position, code: c.code, active: c.active !== false });
    setShowModal(true);
  };

  const handleSave = async () => {
    const token = getToken();
    const url = editing ? `/api/custom-codes/${editing.id}` : "/api/custom-codes";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    });
    setShowModal(false);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this code snippet?")) return;
    const token = getToken();
    await fetch(`/api/custom-codes/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    load();
  };

  const toggleActive = async (c: CustomCode) => {
    const token = getToken();
    await fetch(`/api/custom-codes/${c.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ active: !c.active }),
    });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold">Custom Code Injector</h2>
          <p className="text-sm text-gray-500 mt-1">Inject custom scripts into &lt;head&gt; or &lt;body&gt; of your site (e.g., Google Analytics, Facebook Pixel)</p>
        </div>
        <button onClick={openNew} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark">+ Add Code</button>
      </div>

      <div className="space-y-4">
        {codes.map((c) => (
          <div key={c.id} className="bg-white rounded-xl border p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${c.active ? "bg-green-500" : "bg-gray-300"}`} />
                <h3 className="font-medium">{c.name}</h3>
                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded capitalize">&lt;{c.position}&gt;</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => toggleActive(c)} className="text-xs font-medium text-gray-600 hover:text-primary">
                  {c.active ? "Disable" : "Enable"}
                </button>
                <button onClick={() => openEdit(c)} className="text-xs font-medium text-blue-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(c.id)} className="text-xs font-medium text-red-600 hover:underline">Delete</button>
              </div>
            </div>
            <pre className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600 overflow-x-auto max-h-24">{c.code}</pre>
          </div>
        ))}
        {codes.length === 0 && (
          <div className="bg-white rounded-xl border p-8 text-center text-gray-500">
            <p>No custom code snippets added yet.</p>
            <p className="text-sm mt-1">Use this to add Google Analytics, Facebook Pixel, or custom CSS/JS.</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-xl w-full max-w-xl p-6 shadow-xl animate-slide-down">
            <h3 className="text-lg font-bold mb-4">{editing ? "Edit Code Snippet" : "Add Code Snippet"}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary" placeholder="e.g., Google Analytics" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Position</label>
                <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary">
                  <option value="head">Head (&lt;head&gt;)</option>
                  <option value="body">Body (&lt;body&gt;)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Code *</label>
                <textarea
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  rows={8}
                  className="w-full border rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-primary"
                  placeholder="<script>...</script>"
                />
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
