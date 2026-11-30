import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Product } from "@/lib/mock-data";
import {
  cn,
  formatRupiah,
  getPatchouliTier,
  getTierColorClass,
  isVerified,
} from "@/lib/utils";

type BatchTableProps = {
  products: Product[];
};

export function BatchTable({ products }: BatchTableProps) {
  return (
    <Card className="bg-white border-border">
      <CardHeader>
        <CardTitle className="text-lg text-primary">
          Daftar Batch Minyak Nilam
        </CardTitle>
        <CardDescription>
          Batch milik perusahaan Anda yang terdaftar di katalog Valam.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              Belum ada batch yang terhubung dengan akun ini
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Pastikan nama perusahaan Anda sesuai dengan data penyuling di
              katalog atau gunakan akun demo supplier.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="py-3 pr-4 font-semibold">Batch &amp; Pemasok</th>
                  <th className="py-3 pr-4 font-semibold">Daerah Asal</th>
                  <th className="py-3 pr-4 font-semibold">Kadar PA</th>
                  <th className="py-3 pr-4 font-semibold">Stok</th>
                  <th className="py-3 pr-4 font-semibold">Harga / kg</th>
                  <th className="py-3 pr-4 font-semibold">Status &amp; EUDR</th>
                  <th className="py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((product) => {
                  const verified = isVerified(product.status);
                  const tier = getPatchouliTier(product.pa_percentage);

                  return (
                    <tr
                      key={product.id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="py-3.5 pr-4">
                        <Link
                          href={`/katalog/${product.id}`}
                          className="font-mono text-xs font-semibold text-primary hover:underline"
                        >
                          {product.batch_code}
                        </Link>
                        <p className="mt-0.5 font-medium text-foreground">
                          {product.supplier_name}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4 text-muted-foreground">
                        {product.origin_village}, {product.origin_district}
                      </td>
                      <td className="py-3.5 pr-4">
                        {verified ? (
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {product.pa_percentage}%
                            </span>
                            <span
                              className={cn(
                                "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                                getTierColorClass(tier)
                              )}
                            >
                              {tier}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 font-medium text-foreground">
                        {product.available_volume_kg} kg
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-primary">
                        {formatRupiah(product.price_per_kg)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {verified ? (
                            <Badge className="bg-primary">Terverifikasi</Badge>
                          ) : (
                            <Badge variant="secondary">Dalam Uji Lab</Badge>
                          )}
                          {product.is_eudr && (
                            <Badge variant="outline" className="bg-white">
                              EUDR
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-3">
                          <Link
                            href={`/traceability/${product.id}`}
                            className="inline-flex items-center text-xs font-semibold text-valam-gold-600 hover:underline"
                          >
                            Traceability
                          </Link>
                          <Link
                            href={`/katalog/${product.id}`}
                            className="inline-flex items-center text-xs font-semibold text-primary hover:underline"
                          >
                            Lihat Detail
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
