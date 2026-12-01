"use client";

import { useMemo } from "react";
import { Boxes, ClipboardList, Package, Wallet } from "lucide-react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { BatchTable } from "@/components/dashboard/BatchTable";
import { OrderTable } from "@/components/dashboard/OrderTable";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrderContext";
import {
  getBatchPaChartData,
  getBatchSalesChartData,
  getSupplierOrders,
  getSupplierProducts,
  getSupplierStats,
} from "@/lib/supplier";
import { formatRupiah } from "@/lib/utils";

function SupplierDashboardContent() {
  const { user } = useAuth();
  const {
    orders,
    isLoading: isOrdersLoading,
    error: ordersError,
    updateOrderStatus,
  } = useOrders();

  const supplierProducts = useMemo(() => getSupplierProducts(user), [user]);
  const supplierOrders = useMemo(
    () => getSupplierOrders(orders, supplierProducts),
    [orders, supplierProducts]
  );
  const stats = useMemo(
    () => getSupplierStats(supplierProducts, supplierOrders),
    [supplierProducts, supplierOrders]
  );
  const salesData = useMemo(
    () => getBatchSalesChartData(supplierProducts, supplierOrders),
    [supplierProducts, supplierOrders]
  );
  const paData = useMemo(
    () => getBatchPaChartData(supplierProducts),
    [supplierProducts]
  );

  return (
    <div className="container py-10 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold text-primary">
              Dashboard Supplier
            </h1>
            <Badge variant="secondary">Supplier</Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {user?.perusahaan ?? user?.nama} — Pantau batch minyak nilam,
            kadar PA, dan pesanan masuk.
          </p>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Batch Aktif"
          value={String(stats.totalBatches)}
          subtitle="Batch terdaftar di katalog"
          accent="green"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          title="Total Stok"
          value={`${stats.totalStockKg.toLocaleString("id-ID")} kg`}
          subtitle="Volume tersedia saat ini"
          accent="brown"
          icon={<Boxes className="h-5 w-5" />}
        />
        <StatCard
          title="Pesanan Masuk"
          value={isOrdersLoading ? "..." : String(stats.incomingOrders)}
          subtitle="Pesanan memuat batch Anda"
          accent="gold"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          title="Pendapatan Simulasi"
          value={isOrdersLoading ? "..." : formatRupiah(stats.totalRevenue)}
          subtitle="Akumulasi item milik Anda"
          accent="green"
          icon={<Wallet className="h-5 w-5" />}
        />
      </section>

      <section>
        <SalesChart salesData={salesData} paData={paData} />
      </section>

      <section>
        {isOrdersLoading ? (
          <div className="rounded-lg border border-border bg-white p-8 text-center text-sm text-muted-foreground">
            Memuat data pesanan masuk...
          </div>
        ) : ordersError ? (
          <div
            role="alert"
            className="rounded-lg border border-error/30 bg-red-50 p-6 text-center text-sm text-error"
          >
            {ordersError}
          </div>
        ) : (
          <OrderTable
            orders={supplierOrders}
            onUpdateStatus={updateOrderStatus}
          />
        )}
      </section>

      <section>
        <BatchTable products={supplierProducts} />
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth role="supplier">
      <SupplierDashboardContent />
    </RequireAuth>
  );
}
