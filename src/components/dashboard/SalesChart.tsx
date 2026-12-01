"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { BatchPaPoint, BatchSalesPoint } from "@/lib/supplier";
import { formatRupiah } from "@/lib/utils";

type SalesChartProps = {
  salesData: BatchSalesPoint[];
  paData: BatchPaPoint[];
};

function formatShortRupiah(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return String(value);
}

export function SalesChart({ salesData, paData }: SalesChartProps) {
  const hasSales = salesData.some((item) => item.pendapatan > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0 bg-white border-border">
        <CardHeader>
          <CardTitle className="text-lg text-primary">
            Pendapatan Simulasi per Batch
          </CardTitle>
          <CardDescription>
            Akumulasi nilai pesanan masuk berdasarkan kode batch milik Anda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {salesData.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              Belum ada batch terdaftar untuk ditampilkan.
            </div>
          ) : !hasSales ? (
            <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-dashed border-border px-4 text-center">
              <p className="text-sm font-medium text-foreground">
                Belum ada transaksi penjualan simulasi
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Grafik pendapatan akan terisi otomatis setelah pembeli melakukan
                checkout pada batch Anda.
              </p>
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={salesData}
                  margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis
                    dataKey="batchCode"
                    tick={{ fill: "#57534E", fontSize: 12 }}
                    axisLine={{ stroke: "#E0DCDA" }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatShortRupiah}
                    tick={{ fill: "#57534E", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [
                      formatRupiah(Number(value ?? 0)),
                      "Pendapatan",
                    ]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E7E5E4",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      backgroundColor: "#ffffff",
                    }}
                  />
                  <Bar
                    dataKey="pendapatan"
                    name="Pendapatan"
                    fill="#1B5E3A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="min-w-0 bg-white border-border">
        <CardHeader>
          <CardTitle className="text-lg text-primary">
            Kadar Patchouli Alcohol (PA) per Batch
          </CardTitle>
          <CardDescription>
            Perbandingan kadar PA hasil uji lab terhadap standar minimum 30%.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {paData.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              Belum ada data kadar PA batch.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={paData}
                  margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis
                    dataKey="batchCode"
                    tick={{ fill: "#57534E", fontSize: 12 }}
                    axisLine={{ stroke: "#E0DCDA" }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 40]}
                    unit="%"
                    tick={{ fill: "#57534E", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${Number(value ?? 0)}%`, "Kadar PA"]}
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #E7E5E4",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                      backgroundColor: "#ffffff",
                    }}
                  />
                  <ReferenceLine
                    y={30}
                    stroke="#6B4423"
                    strokeDasharray="4 4"
                    label={{
                      value: "Min 30%",
                      position: "insideTopRight",
                      fill: "#6B4423",
                      fontSize: 11,
                    }}
                  />
                  <Bar
                    dataKey="kadarPa"
                    name="Kadar PA"
                    fill="#C8922A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
