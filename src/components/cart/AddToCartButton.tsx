"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { getEffectiveMoq, useCart } from "@/context/CartContext";
import type { Product } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  product: Product;
  showQtyInput?: boolean;
  className?: string;
};

export function AddToCartButton({
  product,
  showQtyInput = false,
  className,
}: AddToCartButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { addItem } = useCart();

  const moq = getEffectiveMoq(product);
  const [qty, setQty] = useState<number>(moq);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 4000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function handleAdd() {
    if (isAuthLoading) return;

    if (!user) {
      const target = pathname ? `?redirect=${encodeURIComponent(pathname)}` : "";
      router.push(`/login${target}`);
      return;
    }

    if (user.role !== "buyer") {
      setFeedback({
        type: "error",
        text: "Hanya akun buyer yang dapat menambahkan produk ke keranjang.",
      });
      return;
    }

    const result = addItem(product.id, showQtyInput ? qty : undefined);
    if (!result.ok) {
      setFeedback({ type: "error", text: result.error });
      return;
    }

    setFeedback({
      type: "success",
      text: result.message ?? "Produk ditambahkan ke keranjang.",
    });
  }

  return (
    <div className={cn("space-y-2", className)}>
      {showQtyInput && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor={`qty-${product.id}`} className="font-medium">
              Jumlah Pembelian (kg)
            </label>
            <span className="text-xs text-muted-foreground">
              MOQ {moq} kg · Stok {product.available_volume_kg} kg
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setQty((prev) => Math.max(moq, prev - 5))}
              aria-label="Kurangi 5 kg"
            >
              -5
            </Button>
            <Input
              id={`qty-${product.id}`}
              type="number"
              min={moq}
              max={product.available_volume_kg}
              step={1}
              value={Number.isNaN(qty) ? "" : qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="text-center font-semibold"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setQty((prev) => Math.min(product.available_volume_kg, prev + 5))
              }
              aria-label="Tambah 5 kg"
            >
              +5
            </Button>
          </div>
        </div>
      )}

      <Button
        type="button"
        onClick={handleAdd}
        size={showQtyInput ? "lg" : "sm"}
        className="w-full"
        disabled={isAuthLoading}
      >
        <ShoppingCart className="h-4 w-4" />
        Tambah ke Keranjang
      </Button>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={cn(
            "rounded-md border px-3 py-2 text-xs",
            feedback.type === "error"
              ? "border-error/30 bg-red-50 text-error"
              : "border-valam-green-200 bg-valam-green-50 text-valam-green-900"
          )}
        >
          <span>{feedback.text}</span>
          {feedback.type === "success" && (
            <>
              {" "}
              <Link href="/keranjang" className="font-semibold underline hover:text-primary">
                Lihat Keranjang
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
