import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, OrderRecord, Product, ToastMessage } from "../types";

interface CartState {
  items: Record<string, CartItem>;
  promoCode: string | null;
  cartOpen: boolean;
  roverOpen: boolean;
  roverInitialQuery: string;
  quickViewProduct: Product | null;
  activeOrder: OrderRecord | null;
  bounceKey: number;
  toasts: ToastMessage[];

  addItem: (product: Product, qty?: number) => void;
  decrementItem: (productId: string) => void;
  removeItem: (productId: string) => void;
  bulkAdd: (products: Product[]) => void;
  clearCart: () => void;

  setPromoCode: (code: string | null) => void;
  setCartOpen: (open: boolean) => void;
  openRover: (initialQuery?: string) => void;
  closeRover: () => void;
  setQuickViewProduct: (product: Product | null) => void;
  setActiveOrder: (order: OrderRecord | null) => void;

  pushToast: (text: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: {},
      promoCode: null,
      cartOpen: false,
      roverOpen: false,
      roverInitialQuery: "",
      quickViewProduct: null,
      activeOrder: null,
      bounceKey: 0,
      toasts: [],

      addItem: (product, qty = 1) => {
        set((state) => {
          const existing = state.items[product.id];
          const nextQty = Math.min(product.stock || 20, (existing?.quantity || 0) + qty);
          return {
            items: {
              ...state.items,
              [product.id]: { product, quantity: nextQty },
            },
            bounceKey: state.bounceKey + 1,
          };
        });
      },

      decrementItem: (productId) => {
        set((state) => {
          const existing = state.items[productId];
          if (!existing) return state;
          if (existing.quantity <= 1) {
            const copy = { ...state.items };
            delete copy[productId];
            return { items: copy };
          }
          return {
            items: {
              ...state.items,
              [productId]: { ...existing, quantity: existing.quantity - 1 },
            },
          };
        });
      },

      removeItem: (productId) => {
        set((state) => {
          const copy = { ...state.items };
          delete copy[productId];
          return { items: copy };
        });
      },

      bulkAdd: (products) => {
        if (!products.length) return;
        set((state) => {
          const next = { ...state.items };
          for (const product of products) {
            const existing = next[product.id];
            next[product.id] = {
              product,
              quantity: Math.min(product.stock || 20, (existing?.quantity || 0) + 1),
            };
          }
          return {
            items: next,
            bounceKey: state.bounceKey + 1,
          };
        });
        get().pushToast(
          `Added ${products.length} ingredient${products.length === 1 ? "" : "s"} to your cart`,
          "success"
        );
      },

      clearCart: () => set({ items: {}, promoCode: null }),
      setPromoCode: (code) => set({ promoCode: code ? code.trim().toUpperCase() : null }),
      setCartOpen: (open) => set({ cartOpen: open }),
      openRover: (initialQuery = "") => set({ roverOpen: true, roverInitialQuery: initialQuery }),
      closeRover: () => set({ roverOpen: false, roverInitialQuery: "" }),
      setQuickViewProduct: (product) => set({ quickViewProduct: product }),
      setActiveOrder: (order) => set({ activeOrder: order }),

      pushToast: (text, tone = "success") => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => ({ toasts: [...state.toasts.slice(-2), { id, text, tone }] }));
        window.setTimeout(() => {
          get().dismissToast(id);
        }, 2800);
      },

      dismissToast: (id) => {
        set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
      },
    }),
    {
      name: "zapcart-store-v1",
      partialize: (state) => ({
        items: state.items,
        promoCode: state.promoCode,
      }),
    }
  )
);
