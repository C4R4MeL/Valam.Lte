"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { CreateOrderInput, Order, OrderStatus } from "@/types/order";

const ORDERS_STORAGE_KEY = "valam_orders";

type OrderContextValue = {
  orders: Order[];
  isLoading: boolean;
  createOrder: (input: CreateOrderInput) => Order;
  getOrderById: (orderId: string) => Order | undefined;
  getOrdersByUser: (userId: string) => Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
};

const OrderContext = createContext<OrderContextValue | undefined>(undefined);

function readOrdersFromStorage(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is Order =>
        typeof entry === "object" &&
        entry !== null &&
        "id" in entry &&
        "userId" in entry &&
        "items" in entry &&
        typeof entry.id === "string" &&
        typeof entry.userId === "string" &&
        Array.isArray(entry.items)
    );
  } catch {
    return [];
  }
}

function generateOrderId(existingIds: Set<string>): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `VAL-ORD-${yyyy}${mm}${dd}-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `VAL-ORD-${yyyy}${mm}${dd}-${String(Date.now()).slice(-4)}`;
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setOrders(readOrdersFromStorage());
    setIsLoading(false);
  }, []);

  const persistOrders = useCallback((nextOrders: Order[]) => {
    setOrders(nextOrders);
    if (typeof window === "undefined") return;
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
  }, []);

  const createOrder = useCallback(
    (input: CreateOrderInput): Order => {
      const current = readOrdersFromStorage();
      const existingIds = new Set(current.map((o) => o.id));
      const defaultStatus: OrderStatus =
        input.metodePembayaran === "cod" ? "diproses" : "menunggu_pembayaran";

      const newOrder: Order = {
        ...input,
        id: generateOrderId(existingIds),
        status: input.status ?? defaultStatus,
        createdAt: new Date().toISOString(),
      };

      persistOrders([newOrder, ...current]);
      return newOrder;
    },
    [persistOrders]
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
    (orderId: string, status: OrderStatus) => {
      const nextOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      );
      persistOrders(nextOrders);
    },
    [orders, persistOrders]
  );

  return (
    <OrderContext.Provider
      value={{
        orders,
        isLoading,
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
