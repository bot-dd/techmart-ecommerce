"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  status: string | null;
  total: string;
  items: { title: string; quantity: number; price: number }[];
  createdAt: string | null;
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get("order") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const orderParam = searchParams.get("order");
    if (orderParam) {
      setOrderNumber(orderParam);
      handleTrack(orderParam);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTrack = async (num?: string) => {
    const trackNum = num || orderNumber;
    if (!trackNum.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(trackNum)}`);
      const data = await res.json();
      if (data.error) {
        setError("Order not found. Please check the order number.");
        setOrder(null);
      } else {
        setOrder(data);
      }
    } catch {
      setError("Failed to track order. Please try again.");
    }
    setLoading(false);
  };

  const statusSteps = ["pending", "processing", "shipped", "delivered"];
  const currentStep = order ? statusSteps.indexOf(order.status || "pending") : -1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">📦 Track Your Order</h1>
      <div className="bg-white rounded-xl p-6 border mb-6">
        <div className="flex gap-2">
          <input
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Enter your order number (e.g., ORD-XXXXXXXX)"
            className="flex-1 border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary"
          />
          <button
            onClick={() => handleTrack()}
            disabled={loading}
            className="px-6 py-2.5 bg-primary text-white rounded-lg font-medium text-sm hover:bg-primary-dark disabled:bg-gray-300"
          >
            {loading ? "..." : "Track"}
          </button>
        </div>
        {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      </div>

      {order && (
        <div className="bg-white rounded-xl p-6 border">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-lg font-bold">{order.orderNumber}</h2>
              <p className="text-sm text-gray-500">
                {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : ""}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
              order.status === "delivered" ? "bg-green-100 text-green-700" :
              order.status === "shipped" ? "bg-blue-100 text-blue-700" :
              "bg-yellow-100 text-yellow-700"
            }`}>
              {order.status}
            </span>
          </div>

          {/* Progress */}
          <div className="flex items-center justify-between mb-6">
            {statusSteps.map((step, idx) => (
              <div key={step} className="flex items-center flex-1 last:flex-initial">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  idx <= currentStep ? "bg-primary text-white" : "bg-gray-200 text-gray-500"
                }`}>
                  {idx <= currentStep ? "✓" : idx + 1}
                </div>
                {idx < statusSteps.length - 1 && (
                  <div className={`flex-1 h-1 mx-1 rounded ${idx < currentStep ? "bg-primary" : "bg-gray-200"}`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-500 mb-6 px-1">
            <span>Pending</span><span>Processing</span><span>Shipped</span><span>Delivered</span>
          </div>

          {/* Items */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Items</h3>
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between text-sm py-2 border-b last:border-0">
                <span>{item.title} × {item.quantity}</span>
                <span className="font-medium">৳{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-lg pt-3">
              <span>Total</span>
              <span className="text-primary">৳{Number(order.total).toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-8 text-center">Loading...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
