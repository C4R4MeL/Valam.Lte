"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { CreateOrderInput, Order, OrderStatus } from "@/types/order";

export type OrderActionResult =
  | { ok: true; order: Order }
  | { ok: false; error: string };

type OrderContextValue = {
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  createOrder: (input: CreateOrderInput) => Promise<OrderActionResult>;
  getOrderById: (orderId: string) => Order | undefined;
  getOrdersByUser: (userId: string) => Order[];
  updateOrderStatus: (
    orderId: string,
    status: OrderStatus
  ) => Promise<OrderActionResult>;
};

const OrderContext = createContext<OrderContextValue | undefined>(undefined);

type ApiOrderPayload = {
  order?: Order;
  orders?: Order[];
  error?: string;
};

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!user) {
      setOrders([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders", { cache: "no-store" });
        const data = (await response.json().catch(() => ({}))) as ApiOrderPayload;

        if (!response.ok) {
          if (active) {
            setOrders([]);
            setError(data.error ?? "Gagal memuat daftar pesanan.");
          }
          return;
        }

        if (active) {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch {
        if (active) {
          setOrders([]);
          setError("Tidak dapat terhubung ke server untuk memuat pesanan.");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadOrders();
    return () => {
      active = false;
    };
  }, [isAuthLoading, user]);

  const createOrder = useCallback(
    async (input: CreateOrderInput): Promise<OrderActionResult> => {
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: input.items.map((item) => ({
              productId: item.productId,
              qty: item.qty,
            })),
            alamat: input.alamat,
            metodePengiriman: input.metodePengiriman,
            metodePembayaran: input.metodePembayaran,
          }),
        });

        const data = (await response.json().catch(() => ({}))) as ApiOrderPayload;

        if (!response.ok || !data.order) {
          return {
            ok: false,
            error: data.error ?? "Gagal membuat pesanan.",
          };
        }

        const created = data.order;
        setOrders((prev) => [created, ...prev]);
        return { ok: true, order: created };
      } catch {
        return {
          ok: false,
          error: "Tidak dapat terhubung ke server. Coba lagi.",
        };
      }
    },
    []
  );

  const getOrderById = useCallback(
    (orderId: string): Order | undefined =>
      orders.find((order) => order.id === orderId),
    [orders]
  );

  const getOrdersByUser = useCallback(
    (userId: string): Order[] =>
      orders.filter((order) => order.userId === userId),
    [orders]
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      status: OrderStatus
    ): Promise<OrderActionResult> => {
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
          }
        );

        const data = (await response.json().catch(() => ({}))) as ApiOrderPayload;

        if (!response.ok || !data.order) {
          return {
            ok: false,
            error: data.error ?? "Gagal memperbarui status pesanan.",
          };
        }

        const updated = data.order;
        setOrders((prev) =>
          prev.map((order) => (order.id === orderId ? updated : order))
        );
        return { ok: true, order: updated };
      } catch {
        return {
          ok: false,
          error: "Tidak dapat terhubung ke server saat memperbarui status.",
        };
      }
    },
    []
  );

  return (
    <OrderContext.Provider
      value={{
        orders,
        isLoading,
        error,
        createOrder,
        getOrderById,
        getOrdersByUser,
        updateOrderStatus,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders(): OrderContextValue {
  const ctx = useContext(OrderContext);
  if (!ctx) {
    throw new Error("useOrders harus digunakan di dalam OrderProvider.");
  }
  return ctx;
}
