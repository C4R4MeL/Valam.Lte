"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { OrderActionResult } from "@/context/OrderContext";
import {
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
  ORDER_STATUS_OPTIONS,
  type SupplierOrderEntry,
} from "@/lib/supplier";
import { cn, formatRupiah } from "@/lib/utils";
import type { OrderStatus } from "@/types/order";

type OrderTableProps = {
  orders: SupplierOrderEntry[];
  onUpdateStatus: (
    orderId: string,
    status: OrderStatus
  ) => Promise<OrderActionResult>;
};

function formatOrderDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function OrderTable({ orders, onUpdateStatus }: OrderTableProps) {
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setStatusError(null);
    setUpdatingId(orderId);
    const result = await onUpdateStatus(orderId, nextStatus);
    setUpdatingId(null);

    if (!result.ok) {
      setStatusError(result.error);
    }
  }

  return (
    <Card className="bg-white border-border">
      <CardHeader>
        <CardTitle className="text-lg text-primary">Pesanan Masuk</CardTitle>
        <CardDescription>
          Pesanan pembeli yang memuat batch milik Anda. Perbarui status
          pemrosesan secara langsung.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {statusError && (
          <div
            role="alert"
            className="rounded-md border border-error/30 bg-red-50 px-3 py-2 text-xs text-error"
          >
            {statusError}
          </div>
        )}
        {orders.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              Belum ada pesanan masuk untuk batch Anda
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Untuk mencoba simulasi, masuk sebagai akun buyer, tambahkan batch
              milik Anda dari katalog ke keranjang, lalu selesaikan checkout.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 pr-4 font-semibold">No. Pesanan</th>
                  <th className="py-3 pr-4 font-semibold">Tanggal</th>
                  <th className="py-3 pr-4 font-semibold">Pembeli</th>
                  <th className="py-3 pr-4 font-semibold">Item Milik Anda</th>
                  <th className="py-3 pr-4 font-semibold">Total</th>
                  <th className="py-3 pr-4 font-semibold">Status</th>
                  <th className="py-3 text-right font-semibold">Ubah Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map(({ order, supplierItems, supplierTotal }) => (
                  <tr
                    key={order.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-primary">
                      {order.id}
                    </td>
                    <td className="py-3.5 pr-4 text-muted-foreground whitespace-nowrap">
                      {formatOrderDate(order.createdAt)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <p className="font-medium text-foreground">
                        {order.alamat.namaPenerima}
                      </p>
                      {order.alamat.perusahaan && (
                        <p className="text-xs text-muted-foreground">
                          {order.alamat.perusahaan}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <ul className="space-y-1">
                        {supplierItems.map((item) => (
                          <li
                            key={`${order.id}-${item.productId}`}
                            className="text-xs text-foreground"
                          >
                            <span className="font-medium">{item.namaProduk}</span>{" "}
                            <span className="text-muted-foreground">
                              ({item.qty} kg)
                            </span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-primary whitespace-nowrap">
                      {formatRupiah(supplierTotal)}
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "whitespace-nowrap",
                          getOrderStatusBadgeClass(order.status)
                        )}
                      >
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                    </td>
                    <td className="py-3.5 text-right">
                      <label htmlFor={`status-${order.id}`} className="sr-only">
                        Ubah status pesanan {order.id}
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        disabled={updatingId === order.id}
                        onChange={(event) =>
                          void handleStatusChange(
                            order.id,
                            event.target.value as OrderStatus
                          )
                        }
                        className="h-9 rounded-md border border-input bg-background px-2.5 text-xs font-medium text-foreground ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                      >
                        {ORDER_STATUS_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
