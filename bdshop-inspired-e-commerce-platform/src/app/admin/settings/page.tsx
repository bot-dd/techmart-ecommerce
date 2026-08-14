"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings).catch(() => {});
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    const token = getToken();
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const fields = [
    { section: "Branding", fields: [
      { key: "site_name", label: "Store Name", type: "text" },
      { key: "site_tagline", label: "Tagline", type: "text" },
      { key: "logo_url", label: "Logo URL", type: "text" },
      { key: "primary_color", label: "Primary Color", type: "text" },
      { key: "top_bar_text", label: "Top Bar Text", type: "text" },
    ]},
    { section: "Contact", fields: [
      { key: "hotline", label: "Hotline Number", type: "text" },
      { key: "email", label: "Email", type: "text" },
      { key: "address", label: "Physical Address", type: "textarea" },
    ]},
    { section: "Social Media", fields: [
      { key: "facebook_url", label: "Facebook URL", type: "text" },
      { key: "twitter_url", label: "Twitter/X URL", type: "text" },
      { key: "instagram_url", label: "Instagram URL", type: "text" },
      { key: "youtube_url", label: "YouTube URL", type: "text" },
    ]},
    { section: "Shipping & Payment", fields: [
      { key: "shipping_cost", label: "Default Shipping Cost (৳)", type: "text" },
      { key: "free_shipping_min", label: "Free Shipping Minimum (৳)", type: "text" },
      { key: "payment_instructions", label: "Payment Instructions", type: "textarea" },
    ]},
    { section: "Policies", fields: [
      { key: "privacy_policy", label: "Privacy Policy", type: "textarea" },
      { key: "return_policy", label: "Return Policy", type: "textarea" },
      { key: "terms_conditions", label: "Terms & Conditions", type: "textarea" },
    ]},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">Site Settings</h2>
        <div className="flex items-center gap-3">
          {saved && <span className="text-green-600 text-sm font-medium">✓ Settings saved!</span>}
          <button onClick={handleSave} disabled={saving} className="bg-primary text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-primary-dark disabled:bg-gray-300">
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {fields.map((section) => (
          <div key={section.section} className="bg-white rounded-xl p-6 border">
            <h3 className="text-lg font-semibold mb-4">{section.section}</h3>
            <div className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  {field.type === "textarea" ? (
                    <textarea
                      value={settings[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      rows={3}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    />
                  ) : (
                    <input
                      value={settings[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
