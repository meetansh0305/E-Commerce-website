import React, { createContext, useContext, useEffect, useState } from "react";

type Product = {
  id: number;
  image_url?: string | null;
  weight?: number | null;
  is_live_stock?: boolean;
  // include other fields as needed
};

type Line = {
  product: Product;
  quantity: number;
};

type CartContextShape = {
  lines: Line[];
  add: (product: Product, qty?: number) => void;
  setQty: (productId: number, qty: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
  totalItems: number;
};

const CartContext = createContext<CartContextShape | null>(null);

const STORAGE_KEY = "gj_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      return JSON.parse(raw) as Line[];
    } catch (e) {
      console.warn("cart parse error", e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch (e) {
      console.warn("cart persist error", e);
    }
  }, [lines]);

  const add = (product: Product, qty = 1) => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.product.id === product.id);
      if (idx === -1) {
        return [...prev, { product, quantity: qty }];
      } else {
        const copy = [...prev];
        copy[idx] = { product, quantity: Math.max(1, copy[idx].quantity + qty) };
        return copy;
      }
    });
    console.log("Cart: add", product.id, "qty", qty);
  };

  const setQty = (productId: number, qty: number) => {
    setLines((prev) => {
      const copy = prev.map((l) => (l.product.id === productId ? { ...l, quantity: Math.max(1, qty) } : l));
      console.log("Cart: setQty", productId, qty);
      return copy;
    });
  };

  const remove = (productId: number) => {
    setLines((prev) => prev.filter((l) => l.product.id !== productId));
    console.log("Cart: remove", productId);
  };

  const clear = () => {
    setLines([]);
    console.log("Cart: clear");
  };

  const totalItems = lines.reduce((s, l) => s + l.quantity, 0);

  return (
    <CartContext.Provider value={{ lines, add, setQty, remove, clear, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextShape {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
