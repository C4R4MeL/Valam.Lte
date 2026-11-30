"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PAYMENT_OPTIONS, SHIPPING_OPTIONS } from "@/lib/checkout";
import { cn, formatRupiah } from "@/lib/utils";
import type { OrderAddress, PaymentMethod, ShippingMethod } from "@/types/order";

type CheckoutFormProps = {
  address: OrderAddress;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  totalKg: number;
  error: string;
  isSubmitting: boolean;
  onAddressChange: (next: OrderAddress) => void;
  onShippingChange: (method: ShippingMethod) => void;
  onPaymentChange: (method: PaymentMethod) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
};

const textareaClass =
  "flex min-h-[84px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function CheckoutForm({
  address,
  shippingMethod,
  paymentMethod,
  totalKg,
  error,
  isSubmitting,
  onAddressChange,
  onShippingChange,
  onPaymentChange,
  onSubmit,
}: CheckoutFormProps) {
  function setField<K extends keyof OrderAddress>(key: K, value: OrderAddress[K]) {
    onAddressChange({ ...address, [key]: value });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-md border border-error/30 bg-red-50 px-4 py-3 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg text-primary">Informasi Penerima & Pengiriman</CardTitle>
          <CardDescription>
            Lengkapi alamat tujuan pengiriman untuk pesanan batch minyak nilam Anda.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="checkout-nama" className="text-sm font-medium">
                Nama Penerima <span className="text-error">*</span>
              </label>
              <Input
                id="checkout-nama"
                type="text"
                placeholder="Nama lengkap penerima"
                value={address.namaPenerima}
                onChange={(e) => setField("namaPenerima", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-perusahaan" className="text-sm font-medium">
                Perusahaan / Instansi
              </label>
              <Input
                id="checkout-perusahaan"
                type="text"
                placeholder="Contoh: PT Aroma Nusantara (opsional)"
                value={address.perusahaan ?? ""}
                onChange={(e) => setField("perusahaan", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="checkout-telepon" className="text-sm font-medium">
                No. Telepon <span className="text-error">*</span>
              </label>
              <Input
                id="checkout-telepon"
                type="tel"
                placeholder="Contoh: 081234567890"
                value={address.telepon}
                onChange={(e) => setField("telepon", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="checkout-kota" className="text-sm font-medium">
                Kota / Provinsi <span className="text-error">*</span>
              </label>
              <Input
                id="checkout-kota"
                type="text"
                placeholder="Contoh: Jakarta Selatan, DKI Jakarta"
                value={address.kotaProvinsi}
                onChange={(e) => setField("kotaProvinsi", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="checkout-alamat" className="text-sm font-medium">
              Alamat Lengkap <span className="text-error">*</span>
            </label>
            <textarea
              id="checkout-alamat"
              placeholder="Nama jalan, nomor bangunan/gudang, kecamatan, kode pos"
              value={address.alamatLengkap}
              onChange={(e) => setField("alamatLengkap", e.target.value)}
              className={textareaClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="checkout-catatan" className="text-sm font-medium">
              Catatan Pengiriman
            </label>
            <Input
              id="checkout-catatan"
              type="text"
              placeholder="Instruksi khusus pengemasan atau jadwal terima (opsional)"
              value={address.catatan ?? ""}
              onChange={(e) => setField("catatan", e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg text-primary">Metode Pengiriman</CardTitle>
          <CardDescription>
            Tarif pengiriman simulasi dihitung berdasarkan total berat ({totalKg} kg).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {SHIPPING_OPTIONS.map((opt) => {
            const selected = shippingMethod === opt.value;
            const cost = totalKg * opt.ratePerKg;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onShippingChange(opt.value)}
                className={cn(
                  "rounded-lg border p-4 text-left transition-colors",
                  selected
                    ? "border-primary bg-valam-green-50"
                    : "border-input bg-white hover:bg-muted/50"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-primary">{opt.label}</span>
                  <span className="text-sm font-bold text-primary">{formatRupiah(cost)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {opt.estimasi} · {formatRupiah(opt.ratePerKg)}/kg
                </p>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="text-lg text-primary">Metode Pembayaran (Simulasi)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {PAYMENT_OPTIONS.map((opt) => {
            const selected = paymentMethod === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onPaymentChange(opt.value)}
                className={cn(
                  "w-full rounded-lg border p-4 text-left transition-colors",
                  selected
                    ? "border-primary bg-valam-green-50"
                    : "border-input bg-white hover:bg-muted/50"
                )}
              >
                <span className="block font-semibold text-primary">{opt.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{opt.desc}</span>
              </button>
            );
          })}
        </CardContent>
      </Card>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Memproses Pesanan..." : "Buat Pesanan"}
      </Button>
    </form>
  );
}
