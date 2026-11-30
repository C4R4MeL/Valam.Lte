import { products, type Product } from "@/lib/mock-data";
import type { User } from "@/types/auth";
import type { Order, OrderItem, OrderStatus } from "@/types/order";

const DEMO_SUPPLIER_EMAIL = "supplier@valam.id";
const DEMO_SUPPLIER_COMPANY = "Koperasi Nilam Aceh Barat";

export type SupplierOrderEntry = {
  order: Order;
  supplierItems: OrderItem[];
  supplierTotal: number;
  supplierKg: number;
};

export type SupplierStats = {
  totalBatches: number;
  totalStockKg: number;
  incomingOrders: number;
  totalRevenue: number;
};

export type BatchSalesPoint = {
  batchCode: string;
  pendapatan: number;
  volumeTerjual: number;
};

export type BatchPaPoint = {
  batchCode: string;
  kadarPa: number;
  isVerified: boolean;
};

export const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "menunggu_pembayaran", label: "Menunggu Pembayaran" },
  { value: "diproses", label: "Diproses" },
  { value: "dikirim", label: "Dikirim" },
  { value: "selesai", label: "Selesai" },
];

export function getOrderStatusLabel(status: OrderStatus): string {
  const matched = ORDER_STATUS_OPTIONS.find((opt) => opt.value === status);
  return matched ? matched.label : status;
}

export function getOrderStatusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "menunggu_pembayaran":
      return "bg-valam-gold-100 text-valam-gold-800 border-valam-gold-300";
    case "diproses":
      return "bg-valam-brown-100 text-valam-brown-700 border-valam-brown-200";
    case "dikirim":
      return "bg-valam-green-100 text-valam-green-700 border-valam-green-200";
    case "selesai":
      return "bg-valam-green-500 text-white border-transparent";
  }
}

/**
 * Mengembalikan daftar batch/produk milik supplier yang sedang login.
 * Pencocokan dilakukan berdasarkan nama perusahaan (`user.perusahaan`) terhadap `product.supplier_name`.
 * Akun demo `supplier@valam.id` dipetakan secara eksplisit ke "Koperasi Nilam Aceh Barat"
 * sebagai fallback apabila field perusahaan tidak terisi.
 */
export function getSupplierProducts(user: User | null): Product[] {
  if (!user || user.role !== "supplier") {
    return [];
  }

  const companyName = user.perusahaan?.trim().toLowerCase();
  if (companyName) {
    const matched = products.filter(
      (product) => product.supplier_name.trim().toLowerCase() === companyName
    );
    if (matched.length > 0) {
      return matched;
    }
  }

  if (user.email.trim().toLowerCase() === DEMO_SUPPLIER_EMAIL) {
    return products.filter(
      (product) =>
        product.supplier_name.trim().toLowerCase() ===
        DEMO_SUPPLIER_COMPANY.toLowerCase()
    );
  }

  return [];
}

/**
 * Menyaring pesanan yang memuat minimal satu item milik supplier.
 * Item milik supplier lain diabaikan dalam perhitungan total dan volume.
 */
export function getSupplierOrders(
  orders: Order[],
  supplierProducts: Product[]
): SupplierOrderEntry[] {
  const ownedIds = new Set(supplierProducts.map((product) => product.id));

  return orders.reduce<SupplierOrderEntry[]>((acc, order) => {
    const supplierItems = order.items.filter((item) =>
      ownedIds.has(item.productId)
    );
    if (supplierItems.length === 0) {
      return acc;
    }

    const supplierTotal = supplierItems.reduce(
      (sum, item) => sum + item.hargaSatuan * item.qty,
      0
    );
    const supplierKg = supplierItems.reduce((sum, item) => sum + item.qty, 0);

    acc.push({
      order,
      supplierItems,
      supplierTotal,
      supplierKg,
    });
    return acc;
  }, []);
}

export function getSupplierStats(
  supplierProducts: Product[],
  supplierOrders: SupplierOrderEntry[]
): SupplierStats {
  const totalStockKg = supplierProducts.reduce(
    (sum, product) => sum + product.available_volume_kg,
    0
  );
  const totalRevenue = supplierOrders.reduce(
    (sum, entry) => sum + entry.supplierTotal,
    0
  );

  return {
    totalBatches: supplierProducts.length,
    totalStockKg,
    incomingOrders: supplierOrders.length,
    totalRevenue,
  };
}

export function getBatchSalesChartData(
  supplierProducts: Product[],
  supplierOrders: SupplierOrderEntry[]
): BatchSalesPoint[] {
  const salesMap = new Map<string, { pendapatan: number; volumeTerjual: number }>();

  for (const entry of supplierOrders) {
    for (const item of entry.supplierItems) {
      const current = salesMap.get(item.productId) ?? {
        pendapatan: 0,
        volumeTerjual: 0,
      };
      salesMap.set(item.productId, {
        pendapatan: current.pendapatan + item.hargaSatuan * item.qty,
        volumeTerjual: current.volumeTerjual + item.qty,
      });
    }
  }

  return supplierProducts.map((product) => {
    const agg = salesMap.get(product.id) ?? { pendapatan: 0, volumeTerjual: 0 };
    return {
      batchCode: product.batch_code,
      pendapatan: agg.pendapatan,
      volumeTerjual: agg.volumeTerjual,
    };
  });
}

export function getBatchPaChartData(
  supplierProducts: Product[]
): BatchPaPoint[] {
  return supplierProducts.map((product) => ({
    batchCode: product.batch_code,
    kadarPa: product.pa_percentage,
    isVerified: product.status === "VERIFIED",
  }));
}
