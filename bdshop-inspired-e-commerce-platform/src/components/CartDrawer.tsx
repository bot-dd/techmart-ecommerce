"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getCart, removeFromCart, updateQuantity, getCartTotal, type CartItem } from "@/store/cart";

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const updateItems = () => setItems(getCart());
    updateItems();
    window.addEventListener("cart-updated", updateItems);
    return () => window.removeEventListener("cart-updated", updateItems);
  }, []);

  useEffect(() => {
    if (open) setItems(getCart());
  }, [open]);

  const total = getCartTotal(items);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl animate-slide-in flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-lg font-bold text-gray-900">Shopping Cart ({items.length})</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              <p className="text-gray-500 text-sm">Your cart is empty</p>
              <button onClick={onClose} className="mt-4 text-primary font-medium text-sm hover:underline">Continue Shopping</button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-3 bg-gray-50 rounded-lg p-3">
                  <div className="w-20 h-20 bg-white rounded flex-shrink-0 overflow-hidden">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No img</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.slug}`} onClick={onClose} className="text-sm font-medium text-gray-900 line-clamp-2 hover:text-primary">
                      {item.title}
                    </Link>
                    {item.variant && <p className="text-xs text-gray-500 mt-0.5">{item.variant}</p>}
                    <p className="text-sm font-bold text-primary mt-1">৳{item.price.toLocaleString()}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border rounded">
                        <button
                          onClick={() => { updateQuantity(item.productId, item.quantity - 1, item.variant); setItems(getCart()); }}
                          className="px-2 py-1 text-gray-500 hover:bg-gray-100"
                        >−</button>
                        <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => { updateQuantity(item.productId, item.quantity + 1, item.variant); setItems(getCart()); }}
                          className="px-2 py-1 text-gray-500 hover:bg-gray-100"
                        >+</button>
                      </div>
                      <button
                        onClick={() => { removeFromCart(item.productId, item.variant); setItems(getCart()); }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t px-5 py-4 space-y-3">
            <div className="flex justify-between text-base font-bold">
              <span>Subtotal</span>
              <span className="text-primary">৳{total.toLocaleString()}</span>
            </div>
            <Link
              href="/checkout"
              onClick={onClose}
              className="block w-full bg-primary text-white text-center py-3 rounded-lg font-semibold hover:bg-primary-dark transition-colors"
            >
              Proceed to Checkout
            </Link>
            <button onClick={onClose} className="w-full text-sm text-gray-600 hover:text-primary text-center py-1">
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
