import type {
  Order,
  OrderAddress,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  ShippingMethod,
} from "@/types/order";

export type DbOrderRow = {
  id: string;
  user_id: string;
  items: unknown;
  alamat: unknown;
  metode_pengiriman: string;
  metode_pembayaran: string;
  subtotal: number | string;
  ongkir: number | string;
  total: number | string;
  status: string;
  created_at: string;
};

const VALID_STATUSES: readonly OrderStatus[] = [
  "menunggu_pembayaran",
  "diproses",
  "dikirim",
  "selesai",
];

const VALID_SHIPPING: readonly ShippingMethod[] = ["reguler", "ekspres"];

const VALID_PAYMENTS: readonly PaymentMethod[] = [
  "transfer_bank",
  "virtual_account",
  "cod",
];

export function isValidOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (VALID_STATUSES as readonly string[]).includes(value)
  );
}

export function isValidShippingMethod(value: unknown): value is ShippingMethod {
  return (
    typeof value === "string" &&
    (VALID_SHIPPING as readonly string[]).includes(value)
  );
}

export function isValidPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (VALID_PAYMENTS as readonly string[]).includes(value)
  );
}

export function generateOrderId(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `VAL-ORD-${yyyy}${mm}${dd}-${suffix}`;
}

export function mapDbOrder(row: DbOrderRow): Order {
  const items = Array.isArray(row.items) ? (row.items as OrderItem[]) : [];
  const alamat =
    typeof row.alamat === "object" && row.alamat !== null
      ? (row.alamat as OrderAddress)
      : {
          namaPenerima: "",
          telepon: "",
          alamatLengkap: "",
          kotaProvinsi: "",
        };

  return {
    id: String(row.id),
    userId: String(row.user_id),
    items,
    alamat,
    metodePengiriman: isValidShippingMethod(row.metode_pengiriman)
      ? row.metode_pengiriman
      : "reguler",
    metodePembayaran: isValidPaymentMethod(row.metode_pembayaran)
      ? row.metode_pembayaran
      : "transfer_bank",
    subtotal: Number(row.subtotal),
    ongkir: Number(row.ongkir),
    total: Number(row.total),
    status: isValidOrderStatus(row.status) ? row.status : "menunggu_pembayaran",
    createdAt: new Date(row.created_at).toISOString(),
  };
}
