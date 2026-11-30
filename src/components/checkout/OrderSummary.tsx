import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getShippingLabel } from "@/lib/checkout";
import { formatRupiah } from "@/lib/utils";
import type { OrderItem, ShippingMethod } from "@/types/order";

type OrderSummaryProps = {
  items: OrderItem[];
  totalKg: number;
  subtotal: number;
  ongkir: number;
  shippingMethod: ShippingMethod;
};

export function OrderSummary({
  items,
  totalKg,
  subtotal,
  ongkir,
  shippingMethod,
}: OrderSummaryProps) {
  const total = subtotal + ongkir;

  return (
    <Card className="bg-white">
      <CardHeader>
        <CardTitle className="text-lg text-primary">Ringkasan Pesanan</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li key={item.productId} className="flex items-start justify-between gap-3 py-2.5 first:pt-0">
              <div>
                <p className="font-semibold text-primary">{item.namaProduk}</p>
                <p className="text-xs text-muted-foreground">
                  {item.supplier} · {item.daerah}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.qty} kg × {formatRupiah(item.hargaSatuan)}
                </p>
              </div>
              <p className="shrink-0 font-semibold">
                {formatRupiah(item.qty * item.hargaSatuan)}
              </p>
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total berat</span>
            <span className="font-medium">{totalKg} kg</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal produk</span>
            <span className="font-medium">{formatRupiah(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Ongkos kirim ({getShippingLabel(shippingMethod)})
            </span>
            <span className="font-medium">{formatRupiah(ongkir)}</span>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
            <span>Total Pembayaran</span>
            <span>{formatRupiah(total)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
