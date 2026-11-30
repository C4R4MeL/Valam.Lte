"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { getProductById, type Product } from "@/lib/mock-data";
import type { CartActionResult, CartItem } from "@/types/cart";

export const MIN_ORDER_QTY_KG = 5;

export function getEffectiveMoq(product: Product): number {
  return Math.max(MIN_ORDER_QTY_KG, product.moq_kg);
}

type CartContextValue = {
  items: CartItem[];
  isLoading: boolean;
  totalItem: number;
  totalKg: number;
  subtotal: number;
  addItem: (productId: string, qty?: number) => CartActionResult;
  updateQty: (productId: string, qty: number) => CartActionResult;
  removeItem: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

function getCartStorageKey(userId?: string): string {
  return userId ? `valam_cart_${userId}` : "valam_cart";
}

function readCartFromStorage(storageKey: string): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        "productId" in item &&
        "qty" in item &&
        typeof item.productId === "string" &&
        typeof item.qty === "number" &&
        Number.isFinite(item.qty) &&
        item.qty > 0 &&
        Boolean(getProductById(item.productId))
    );
  } catch {
    return [];
  }
}

function validateQty(product: Product, qty: number): string | null {
  if (!Number.isFinite(qty) || !Number.isInteger(qty)) {
    return "Kuantitas harus berupa bilangan bulat.";
  }
  const moq = getEffectiveMoq(product);
  if (qty < moq) {
    return `Minimal pembelian untuk batch ${product.batch_code} adalah ${moq} kg.`;
  }
  if (qty > product.available_volume_kg) {
    return `Stok batch ${product.batch_code} tersedia ${product.available_volume_kg} kg.`;
  }
  return null;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const storageKey = getCartStorageKey(user?.id);

  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isAuthLoading) return;
    setItems(readCartFromStorage(storageKey));
    setIsLoading(false);
  }, [isAuthLoading, storageKey]);

  const persistCart = useCallback(
    (nextItems: CartItem[]) => {
      setItems(nextItems);
      if (typeof window === "undefined") return;
      window.localStorage.setItem(storageKey, JSON.stringify(nextItems));
    },
    [storageKey]
  );

  const addItem = useCallback(
    (productId: string, qty?: number): CartActionResult => {
      const product = getProductById(productId);
      if (!product) {
        return { ok: false, error: "Produk tidak ditemukan." };
      }

      const moq = getEffectiveMoq(product);
      const existing = items.find((item) => item.productId === productId);
      const increment = qty ?? moq;
      const nextQty = existing ? existing.qty + increment : increment;

      const validationError = validateQty(product, nextQty);
      if (validationError) {
        return { ok: false, error: validationError };
      }

      const nextItems = existing
        ? items.map((item) =>
            item.productId === productId ? { ...item, qty: nextQty } : item
          )
        : [...items, { productId, qty: nextQty }];

      persistCart(nextItems);
      return {
        ok: true,
        message: `${product.batch_code} (${increment} kg) ditambahkan ke keranjang.`,
      };
    },
    [items, persistCart]
  );

  const updateQty = useCallback(
    (productId: string, qty: number): CartActionResult => {
      const product = getProductById(productId);
      if (!product) {
        return { ok: false, error: "Produk tidak ditemukan." };
      }

      const validationError = validateQty(product, qty);
      if (validationError) {
        return { ok: false, error: validationError };
      }

      const nextItems = items.map((item) =>
        item.productId === productId ? { ...item, qty } : item
      );
      persistCart(nextItems);
      return { ok: true };
    },
    [items, persistCart]
  );

  const removeItem = useCallback(
    (productId: string) => {
      const nextItems = items.filter((item) => item.productId !== productId);
      persistCart(nextItems);
    },
    [items, persistCart]
  );

  const clear = useCallback(() => {
    persistCart([]);
  }, [persistCart]);

  const totalItem = items.length;

  const totalKg = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const product = getProductById(item.productId);
        return product ? sum + product.price_per_kg * item.qty : sum;
      }, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        isLoading,
        totalItem,
        totalKg,
        subtotal,
        addItem,
        updateQty,
        removeItem,
        clear,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart harus digunakan di dalam CartProvider.");
  }
  return ctx;
}
