/**
 * Shopping-cart service. Pure logic, fully testable. Persists to
 * localStorage when used in the browser; tests inject their own storage.
 */

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export const emptyCart = (): CartState => ({ items: [] });

export function addItem(state: CartState, item: Omit<CartItem, "quantity">, qty = 1): CartState {
  if (qty <= 0) throw new Error("Quantity must be positive");
  const existing = state.items.find((i) => i.productId === item.productId);
  if (existing) {
    return {
      items: state.items.map((i) =>
        i.productId === item.productId ? { ...i, quantity: i.quantity + qty } : i
      ),
    };
  }
  return { items: [...state.items, { ...item, quantity: qty }] };
}

export function removeItem(state: CartState, productId: string): CartState {
  return { items: state.items.filter((i) => i.productId !== productId) };
}

export function setQuantity(state: CartState, productId: string, qty: number): CartState {
  if (qty <= 0) return removeItem(state, productId);
  return {
    items: state.items.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i)),
  };
}

export function clearCart(): CartState {
  return emptyCart();
}

export function totals(state: CartState) {
  const itemCount = state.items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = state.items.reduce((s, i) => s + i.price * i.quantity, 0);
  return { itemCount, subtotal: Math.round(subtotal * 100) / 100 };
}

export interface CartStorage {
  get(): CartState | null;
  set(state: CartState): void;
}

export const localCartStorage: CartStorage = {
  get() {
    try {
      const raw = localStorage.getItem("rta:cart");
      return raw ? (JSON.parse(raw) as CartState) : null;
    } catch {
      return null;
    }
  },
  set(state) {
    try { localStorage.setItem("rta:cart", JSON.stringify(state)); } catch { /* ignore */ }
  },
};
