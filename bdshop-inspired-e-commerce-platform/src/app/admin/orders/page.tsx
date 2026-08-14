"use client";
import { useEffect, useState } from "react";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  shippingAddress: string;
  city: string | null;
  notes: string | null;
  items: { title: string; quantity: number; price: number; image?: string }[];
  subtotal: string;
  shippingCost: string | null;
  total: string;
  paymentMethod: string | null;
  status: string | null;
  createdAt: string | null;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selected, setSelected] = useState<Order | null>(null);

  const load = () => {
    const token = getToken();
    fetch("/api/orders", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: number, status: string) => {
    const token = getToken();
    await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    load();
    if (selected?.id === id) setSelected({ ...selected, status });
  };

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Orders ({orders.length})</h2>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left px-4 py-3 font-semibold">Order #</th>
                <th className="text-left px-4 py-3 font-semibold">Customer</th>
                <th className="text-left px-4 py-3 font-semibold">Total</th>
                <th className="text-left px-4 py-3 font-semibold">Payment</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-left px-4 py-3 font-semibold">Date</th>
                <th className="text-right px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-primary">{order.orderNumber}</td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium">{order.customerName}</p>
                      <p className="text-xs text-gray-500">{order.customerPhone}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium">৳{Number(order.total).toLocaleString()}</td>
                  <td className="px-4 py-3 uppercase text-xs font-medium">{order.paymentMethod}</td>
                  <td className="px-4 py-3">
                    <select
                      value={order.status || "pending"}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className={`text-xs font-semibold px-2 py-1 rounded-full border-0 ${statusColors[order.status || "pending"] || ""}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setSelected(order)} className="text-blue-600 text-xs font-medium hover:underline">View</button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-10 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-xl w-full max-w-lg p-6 shadow-xl animate-slide-down">
            <h3 className="text-lg font-bold mb-4">Order {selected.orderNumber}</h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-500">Customer:</span><p className="font-medium">{selected.customerName}</p></div>
                <div><span className="text-gray-500">Phone:</span><p className="font-medium">{selected.customerPhone}</p></div>
                <div className="col-span-2"><span className="text-gray-500">Address:</span><p className="font-medium">{selected.shippingAddress}{selected.city ? `, ${selected.city}` : ""}</p></div>
                {selected.customerEmail && <div className="col-span-2"><span className="text-gray-500">Email:</span><p className="font-medium">{selected.customerEmail}</p></div>}
                {selected.notes && <div className="col-span-2"><span className="text-gray-500">Notes:</span><p className="font-medium">{selected.notes}</p></div>}
              </div>
              <div className="border-t pt-4">
                <h4 className="font-semibold mb-2">Items</h4>
                {selected.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1.5 border-b last:border-0">
                    <span>{item.title} × {item.quantity}</span>
                    <span className="font-medium">৳{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm pt-2">
                  <span className="text-gray-500">Shipping</span>
                  <span>৳{Number(selected.shippingCost || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t mt-2">
                  <span>Total</span>
                  <span className="text-primary">৳{Number(selected.total).toLocaleString()}</span>
                </div>
              </div>
            </div>
            <button onClick={() => setSelected(null)} className="mt-6 w-full py-2 border rounded-lg text-sm font-medium hover:bg-gray-50">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
