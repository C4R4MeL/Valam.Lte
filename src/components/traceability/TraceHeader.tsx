import Link from "next/link";
import { ArrowLeft, Droplets, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/mock-data";
import { cn, getPatchouliTier, getTierColorClass, isVerified } from "@/lib/utils";

type TraceHeaderProps = {
  product: Product;
  verifiedCount?: number;
  totalStages?: number;
};

export function TraceHeader({
  product,
  verifiedCount,
  totalStages,
}: TraceHeaderProps) {
  const verified = isVerified(product.status);
  const tier = getPatchouliTier(product.pa_percentage);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground hover:text-primary">
          <Link href={`/katalog/${product.id}`}>
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Detail Produk
          </Link>
        </Button>

        <Button asChild variant="outline" size="sm" className="bg-white">
          <Link href={`/katalog/${product.id}#coa`}>Lihat Certificate of Analysis</Link>
        </Button>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {verified ? (
                <Badge className="gap-1 bg-primary">Terverifikasi</Badge>
              ) : (
                <Badge variant="secondary" className="gap-1">
                  Dalam Uji Lab
                </Badge>
              )}
              {product.is_eudr && (
                <Badge variant="outline" className="gap-1 bg-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-valam-green-500" />
                  EUDR
                </Badge>
              )}
              {verified && (
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    getTierColorClass(tier)
                  )}
                >
                  {tier}
                </span>
              )}
            </div>

            <p className="mt-3 font-mono text-sm text-muted-foreground">
              Batch {product.batch_code}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-primary sm:text-3xl">
              Jejak Asal — {product.supplier_name}
            </h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0 text-valam-green-500" />
              <span>
                Desa {product.origin_village}, Kab. {product.origin_district}, Aceh
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[340px]">
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-3.5">
              <p className="text-xs text-muted-foreground">Kadar PA</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-bold text-primary">
                <Droplets className="h-4 w-4 text-valam-gold-400" />
                {verified ? `${product.pa_percentage}%` : "Uji Lab"}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-3.5">
              <p className="text-xs text-muted-foreground">Volume Batch</p>
              <p className="mt-1 text-lg font-bold text-foreground">
                {product.available_volume_kg} kg
              </p>
            </div>
            {typeof verifiedCount === "number" && typeof totalStages === "number" && (
              <div className="col-span-2 rounded-xl border border-valam-green-100 bg-valam-green-50/70 p-3.5 sm:col-span-1">
                <p className="text-xs text-valam-green-700">Tahap Terverifikasi</p>
                <p className="mt-1 text-lg font-bold text-valam-green-900">
                  {verifiedCount}/{totalStages}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
