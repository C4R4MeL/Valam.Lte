"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrderContext";
import {
  getOrderStatusLabel,
  getPaymentLabel,
  getShippingLabel,
} from "@/lib/checkout";
import { formatRupiah } from "@/lib/utils";

function SuksesContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id") ?? "";
  const { user } = useAuth();
  const { isLoading, error, getOrderById } = useOrders();

  if (isLoading) {
    return (
      <div className="container py-16 text-center text-sm text-muted-foreground">
        Memuat detail pesanan...
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-16">
        <Card className="mx-auto max-w-lg bg-white text-center">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-error">
              <AlertCircle className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">Gagal Memuat Pesanan</h1>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button asChild>
              <Link href="/katalog">Kembali ke Katalog</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const order = orderId ? getOrderById(orderId) : undefined;
  const isValidOrder = Boolean(order && user && order.userId === user.id);

  if (!order || !isValidOrder) {
    return (
      <div className="container py-16">
        <Card className="mx-auto max-w-lg bg-white text-center">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-error">
              <AlertCircle className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">Pesanan Tidak Ditemukan</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Nomor pesanan tidak valid atau tidak ditemukan pada akun Anda.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild>
                <Link href="/katalog">Kembali ke Katalog</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Ke Beranda</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const createdAtLabel = new Date(order.createdAt).toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <div className="container py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <Card className="bg-white">
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-valam-green-50 text-primary">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-primary">Pesanan Berhasil Dibuat!</h1>
            <p className="text-sm text-muted-foreground">
              Terima kasih telah melakukan pemesanan di Valam. Simpan nomor pesanan Anda untuk pelacakan.
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <span className="rounded-md bg-muted px-3 py-1 font-mono text-sm font-bold text-primary">
                {order.id}
              </span>
              <Badge variant={order.status === "diproses" ? "default" : "secondary"}>
                {getOrderStatusLabel(order.status)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">Dibuat pada {createdAtLabel}</p>
          </CardContent>
        </Card>

        {order.status === "menunggu_pembayaran" && (
          <Card className="border-valam-gold/40 bg-valam-gold-50">
            <CardContent className="space-y-1 p-5 text-sm">
              <p className="font-semibold text-valam-brown-800">
                Instruksi Pembayaran Simulasi ({getPaymentLabel(order.metodePembayaran)})
              </p>
              <p className="text-xs text-valam-brown-700">
                {order.metodePembayaran === "virtual_account"
                  ? `Nomor Virtual Account Simulasi: 8808${order.id.slice(-4)}123456`
                  : "Rekening Bank Simulasi: BSI 7123456789 a.n. PT Valam Niaga Aceh"}
              </p>
              <p className="text-xs font-semibold text-primary">
                Nominal tagihan: {formatRupiah(order.total)}
              </p>
              <p className="pt-1 text-xs text-muted-foreground">
                Status pesanan akan diperbarui oleh supplier setelah pembayaran diverifikasi.
              </p>
            </CardContent>
          </Card>
        )}

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg text-primary">Detail Pengiriman & Pembayaran</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Penerima</p>
              <p className="font-semibold">{order.alamat.namaPenerima}</p>
              {order.alamat.perusahaan && (
                <p className="text-muted-foreground">{order.alamat.perusahaan}</p>
              )}
              <p className="text-muted-foreground">{order.alamat.telepon}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Alamat Tujuan</p>
              <p className="font-medium">{order.alamat.alamatLengkap}</p>
              <p className="text-muted-foreground">{order.alamat.kotaProvinsi}</p>
              {order.alamat.catatan && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Catatan: {order.alamat.catatan}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Metode Pengiriman</p>
              <p className="font-semibold">{getShippingLabel(order.metodePengiriman)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Metode Pembayaran</p>
              <p className="font-semibold">{getPaymentLabel(order.metodePembayaran)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg text-primary">Ringkasan Item</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.productId} className="flex items-start justify-between gap-4 py-2.5 first:pt-0">
                  <div>
                    <p className="font-semibold text-primary">{item.namaProduk}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.supplier} · {item.daerah}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.qty} kg × {formatRupiah(item.hargaSatuan)}
                    </p>
                  </div>
                  <p className="font-semibold">{formatRupiah(item.qty * item.hargaSatuan)}</p>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t border-border pt-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">{formatRupiah(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ongkos kirim</span>
                <span className="font-medium">{formatRupiah(order.ongkir)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
                <span>Total</span>
                <span>{formatRupiah(order.total)}</span>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex flex-wrap gap-3 border-t border-border pt-4">
            <Button asChild>
              <Link href="/katalog">Kembali ke Katalog</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Ke Beranda</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}

export default function CheckoutSuksesPage() {
  return (
    <RequireAuth role="buyer">
      <Suspense
        fallback={
          <div className="container py-16 text-center text-sm text-muted-foreground">
            Memuat halaman konfirmasi...
          </div>
        }
      >
        <SuksesContent />
      </Suspense>
    </RequireAuth>
  );
}
