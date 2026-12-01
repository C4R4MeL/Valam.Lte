"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useOrders } from "@/context/OrderContext";
import { calculateShippingCost, validateCheckoutAddress } from "@/lib/checkout";
import { getProductById } from "@/lib/mock-data";
import type { OrderAddress, OrderItem, PaymentMethod, ShippingMethod } from "@/types/order";

function CheckoutContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, isLoading: isCartLoading, totalKg, subtotal, clear } = useCart();
  const { createOrder } = useOrders();

  const orderCompletedRef = useRef(false);
  const prefilledRef = useRef(false);

  const [address, setAddress] = useState<OrderAddress>({
    namaPenerima: "",
    perusahaan: "",
    telepon: "",
    alamatLengkap: "",
    kotaProvinsi: "",
    catatan: "",
  });
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>("reguler");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("transfer_bank");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && !prefilledRef.current) {
      prefilledRef.current = true;
      setAddress((prev) => ({
        ...prev,
        namaPenerima: prev.namaPenerima || user.nama,
        perusahaan: prev.perusahaan || user.perusahaan || "",
      }));
    }
  }, [user]);

  useEffect(() => {
    if (!isCartLoading && items.length === 0 && !orderCompletedRef.current) {
      router.replace("/keranjang");
    }
  }, [isCartLoading, items.length, router]);

  const orderItems: OrderItem[] = useMemo(
    () =>
      items
        .map((item): OrderItem | null => {
          const product = getProductById(item.productId);
          if (!product) return null;
          return {
            productId: product.id,
            namaProduk: `Minyak Nilam ${product.batch_code}`,
            supplier: product.supplier_name,
            daerah: `${product.origin_village}, ${product.origin_district}`,
            qty: item.qty,
            hargaSatuan: product.price_per_kg,
          };
        })
        .filter((item): item is OrderItem => item !== null),
    [items]
  );

  const ongkir = calculateShippingCost(totalKg, shippingMethod);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!user || orderItems.length === 0) {
      setError("Keranjang Anda kosong atau sesi akun belum siap.");
      return;
    }

    const validationError = validateCheckoutAddress(address);
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    orderCompletedRef.current = true;

    const perusahaanTrimmed = address.perusahaan?.trim();
    const catatanTrimmed = address.catatan?.trim();

    const result = await createOrder({
      userId: user.id,
      items: orderItems,
      alamat: {
        namaPenerima: address.namaPenerima.trim(),
        ...(perusahaanTrimmed ? { perusahaan: perusahaanTrimmed } : {}),
        telepon: address.telepon.trim(),
        alamatLengkap: address.alamatLengkap.trim(),
        kotaProvinsi: address.kotaProvinsi.trim(),
        ...(catatanTrimmed ? { catatan: catatanTrimmed } : {}),
      },
      metodePengiriman: shippingMethod,
      metodePembayaran: paymentMethod,
      subtotal,
      ongkir,
      total: subtotal + ongkir,
    });

    if (!result.ok) {
      orderCompletedRef.current = false;
      setIsSubmitting(false);
      setError(result.error);
      return;
    }

    clear();
    router.replace(`/checkout/sukses?id=${encodeURIComponent(result.order.id)}`);
  }

  if (isCartLoading || (items.length === 0 && !orderCompletedRef.current)) {
    return (
      <div className="container py-16 text-center text-sm text-muted-foreground">
        Memuat halaman checkout...
      </div>
    );
  }

  return (
    <div className="container py-10">
      <Link
        href="/keranjang"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary"
      >
        Kembali ke keranjang
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-primary sm:text-3xl">Checkout Pesanan</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Periksa kembali rincian pesanan Anda sebelum menyelesaikan simulasi pembayaran.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <CheckoutForm
            address={address}
            shippingMethod={shippingMethod}
            paymentMethod={paymentMethod}
            totalKg={totalKg}
            error={error}
            isSubmitting={isSubmitting}
            onAddressChange={setAddress}
            onShippingChange={setShippingMethod}
            onPaymentChange={setPaymentMethod}
            onSubmit={handleSubmit}
          />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <OrderSummary
            items={orderItems}
            totalKg={totalKg}
            subtotal={subtotal}
            ongkir={ongkir}
            shippingMethod={shippingMethod}
          />
        </aside>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth role="buyer">
      <CheckoutContent />
    </RequireAuth>
  );
}
