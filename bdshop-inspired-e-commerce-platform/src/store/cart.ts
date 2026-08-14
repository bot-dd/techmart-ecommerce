// Simple cart state management using localStorage
export interface CartItem {
  productId: number;
  title: string;
  price: number;
  originalPrice: number;
  quantity: number;
  image: string;
  variant?: string;
  slug: string;
}

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem("techmart_cart");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("techmart_cart", JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  const existingIndex = cart.findIndex(
    (i) => i.productId === item.productId && i.variant === item.variant
  );
  if (existingIndex >= 0) {
    cart[existingIndex].quantity += item.quantity;
  } else {
    cart.push(item);
  }
  saveCart(cart);
}

export function removeFromCart(productId: number, variant?: string) {
  const cart = getCart().filter(
    (i) => !(i.productId === productId && i.variant === variant)
  );
  saveCart(cart);
}

export function updateQuantity(productId: number, quantity: number, variant?: string) {
  const cart = getCart();
  const item = cart.find(
    (i) => i.productId === productId && i.variant === variant
  );
  if (item) {
    item.quantity = Math.max(1, quantity);
  }
  saveCart(cart);
}

export function clearCart() {
  saveCart([]);
}

export function getCartTotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function getCartCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}
