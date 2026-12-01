import Link from "next/link";
import { Compass, MapPin, Mountain, SearchX, ShieldCheck, Trees, Users } from "lucide-react";
import { TraceHeader } from "@/components/traceability/TraceHeader";
import { TraceTimeline } from "@/components/traceability/TraceTimeline";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProductById, products } from "@/lib/mock-data";
import { getTraceability } from "@/lib/mock-traceability";

export function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export default function TraceabilityPage({ params }: { params: { id: string } }) {
  const product = getProductById(params.id);
  const traceability = product ? getTraceability(product.id) : undefined;

  if (!product || !traceability) {
    return (
      <div className="container py-16">
        <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-border bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-muted-foreground">
            <SearchX className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-primary">
            Data Traceability Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Maaf, jejak asal untuk batch dengan ID{" "}
            <span className="font-mono font-semibold text-foreground">{params.id}</span>{" "}
            tidak tersedia atau tidak valid.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link href="/katalog">Jelajahi Katalog</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const verifiedCount = traceability.tahapan.filter(
    (stage) => stage.status === "terverifikasi"
  ).length;

  const originDetails = [
    {
      icon: MapPin,
      label: "Desa / Gampong",
      value: `${traceability.asal.desa}, ${traceability.asal.kabupaten}`,
    },
    {
      icon: Users,
      label: "Kelompok Tani",
      value: traceability.asal.kelompokTani,
    },
    {
      icon: Compass,
      label: "Koordinat Lahan",
      value: traceability.asal.koordinat,
    },
    {
      icon: Mountain,
      label: "Ketinggian",
      value: traceability.asal.ketinggian,
    },
    {
      icon: Trees,
      label: "Luas Lahan Terdaftar",
      value: traceability.asal.luasLahan,
    },
  ];

  return (
    <div className="container py-10 space-y-8">
      <TraceHeader
        product={product}
        verifiedCount={verifiedCount}
        totalStages={traceability.tahapan.length}
      />

      <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
        <div className="lg:col-span-2">
          <TraceTimeline stages={traceability.tahapan} />
        </div>

        <aside className="space-y-6">
          <Card className="border-zinc-200 bg-white shadow-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-primary">
                Ringkasan Lokasi Asal
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Provinsi {traceability.asal.provinsi} — Sumber bahan baku nilam
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              {originDetails.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-xl border border-zinc-100 bg-zinc-50/60 p-3"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-valam-green-500" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{item.label}</p>
                      <p className="break-words text-sm font-semibold text-foreground">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}

              {product.is_eudr && traceability.catatanEudr && (
                <div className="rounded-xl border border-valam-green-200 bg-valam-green-50 p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-valam-green-800">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-valam-green-600" />
                    Kepatuhan EUDR Terverifikasi
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-valam-green-900">
                    {traceability.catatanEudr}
                  </p>
                </div>
              )}

              <div className="pt-2">
                <Button asChild variant="outline" className="w-full">
                  <Link href={`/katalog/${product.id}`}>
                    Kembali ke Halaman Produk
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
