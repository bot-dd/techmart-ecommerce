"use client";
import { useEffect, useState } from "react";

export default function PoliciesPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings).catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Store Policies</h1>

      <div className="space-y-8">
        <section className="bg-white rounded-xl p-6 border">
          <h2 className="text-xl font-bold text-gray-900 mb-3">🔒 Privacy Policy</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
            {settings.privacy_policy || "We respect your privacy and protect your personal information."}
          </p>
        </section>

        <section className="bg-white rounded-xl p-6 border">
          <h2 className="text-xl font-bold text-gray-900 mb-3">🔄 Return & Refund Policy</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
            {settings.return_policy || "7-day return policy on all products. Products must be in original packaging."}
          </p>
        </section>

        <section className="bg-white rounded-xl p-6 border">
          <h2 className="text-xl font-bold text-gray-900 mb-3">📋 Terms & Conditions</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
            {settings.terms_conditions || "By using our website, you agree to our terms and conditions."}
          </p>
        </section>

        <section className="bg-white rounded-xl p-6 border">
          <h2 className="text-xl font-bold text-gray-900 mb-3">💳 Payment Information</h2>
          <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
            {settings.payment_instructions || "Cash on Delivery (COD) is available."}
          </p>
        </section>
      </div>
    </div>
  );
}
