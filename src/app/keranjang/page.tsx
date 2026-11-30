"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ShoppingCart, Trash2 } from "lucide-react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getEffectiveMoq, useCart } from "@/context/CartContext";
import { getProductById } from "@/lib/mock-data";
import { formatRupiah, isVerified } from "@/lib/utils";

function KeranjangContent() {
  const { items, isLoading, totalItem, totalKg, subtotal, updateQty, removeItem, clear } =
    useCart();
  const [itemErrors, setItemErrors] = useState<Record<string, string>>({});

  function handleQtyChange(productId: string, nextQty: number) {
    const result = updateQty(productId, nextQty);
    setItemErrors((prev) => {
      const next = { ...prev };
      if (result.ok) {
        delete next[productId];
      } else {
        next[productId] = result.error;
      }
      return next;
    });
  }

  if (isLoading) {
    return (
      <div className="container py-16 text-center text-sm text-muted-foreground">
        Memuat keranjang belanja...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container py-16">
        <Card className="mx-auto max-w-lg bg-white text-center">
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-valam-green-50 text-primary">
              <ShoppingCart className="h-7 w-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary">Keranjang Belanja Kosong</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Belum ada batch minyak nilam di keranjang Anda. Jelajahi katalog untuk memilih produk.
              </p>
            </div>
            <Button asChild>
              <Link href="/katalog">Lihat Katalog</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">Keranjang Belanja</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {totalItem} batch terpilih · Total {totalKg} kg
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-error border-error/30 hover:bg-red-50 hover:text-error"
          onClick={() => {
            clear();
            setItemErrors({});
          }}
        >
          Kosongkan Keranjang
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item) => {
            const product = getProductById(item.productId);
            if (!product) return null;

            const verified = isVerified(product.status);
            const moq = getEffectiveMoq(product);
            const itemSubtotal = product.price_per_kg * item.qty;
            const errorMsg = itemErrors[product.id];

            return (
              <Card key={product.id} className="bg-white overflow-hidden">
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <Link
                      href={`/katalog/${product.id}`}
                      className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-zinc-100 sm:w-28"
                    >
                      <Image
                        src={product.image}
                        alt={`Minyak nilam ${product.batch_code}`}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs text-muted-foreground">
                            {product.batch_code}
                          </p>
                          <Link
                            href={`/katalog/${product.id}`}
                            className="font-semibold text-primary hover:underline"
                          >
                            {product.supplier_name}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            {product.origin_village}, {product.origin_district}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <Badge variant="secondary">
                              PA {verified ? `${product.pa_percentage}%` : "Dalam Uji Lab"}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              MOQ {moq} kg · Stok {product.available_volume_kg} kg
                            </span>
                          </div>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-sm text-muted-foreground">
                            {formatRupiah(product.price_per_kg)} / kg
                          </p>
                          <p className="mt-0.5 text-lg font-bold text-primary">
                            {formatRupiah(itemSubtotal)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            aria-label={`Kurangi kuantitas ${product.batch_code}`}
                            onClick={() => handleQtyChange(product.id, item.qty - 1)}
                          >
                            -
                          </Button>
                          <Input
                            type="number"
                            min={moq}
                            max={product.available_volume_kg}
                            value={item.qty}
                            aria-label={`Kuantitas ${product.batch_code} dalam kg`}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              handleQtyChange(product.id, parsed);
                            }}
                            className="h-8 w-20 text-center text-sm font-semibold"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            aria-label={`Tambah kuantitas ${product.batch_code}`}
                            onClick={() => handleQtyChange(product.id, item.qty + 1)}
                          >
                            +
                          </Button>
                          <span className="text-xs text-muted-foreground">kg</span>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          className="text-error hover:bg-red-50 hover:text-error"
                          onClick={() => {
                            removeItem(product.id);
                            setItemErrors((prev) => {
                              const next = { ...prev };
                              delete next[product.id];
                              return next;
                            });
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                          Hapus
                        </Button>
                      </div>

                      {errorMsg && (
                        <p role="alert" className="text-xs text-error">
                          {errorMsg}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-lg text-primary">Ringkasan Belanja</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Jumlah batch</span>
                <span className="font-medium">{totalItem} batch</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total berat</span>
                <span className="font-medium">{totalKg} kg</span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-primary">
                <span>Subtotal</span>
                <span>{formatRupiah(subtotal)}</span>
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-2">
              {/* Halaman /checkout akan diimplementasikan pada tiket VAL-14. */}
              <Button asChild size="lg" className="w-full">
                <Link href="/checkout">Lanjut ke Checkout</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="w-full">
                <Link href="/katalog">Tambah Batch Lain</Link>
              </Button>
            </CardFooter>
          </Card>
        </aside>
      </div>
    </div>
  );
}

export default function KeranjangPage() {
  return (
    <RequireAuth role="buyer">
      <KeranjangContent />
    </RequireAuth>
  );
}
