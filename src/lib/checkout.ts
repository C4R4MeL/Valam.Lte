import type {
  OrderAddress,
  OrderStatus,
  PaymentMethod,
  ShippingMethod,
} from "@/types/order";

export type ShippingOption = {
  value: ShippingMethod;
  label: string;
  estimasi: string;
  ratePerKg: number;
};

export type PaymentOption = {
  value: PaymentMethod;
  label: string;
  desc: string;
};

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    value: "reguler",
    label: "Kargo Reguler",
    estimasi: "Estimasi 3–5 hari kerja",
    ratePerKg: 12000,
  },
  {
    value: "ekspres",
    label: "Kargo Ekspres",
    estimasi: "Estimasi 1–2 hari kerja",
    ratePerKg: 25000,
  },
];

export const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    value: "transfer_bank",
    label: "Transfer Bank",
    desc: "Transfer ke rekening resmi Valam Indonesia (simulasi)",
  },
  {
    value: "virtual_account",
    label: "Virtual Account",
    desc: "Kode pembayaran VA otomatis untuk verifikasi cepat (simulasi)",
  },
  {
    value: "cod",
    label: "Bayar Saat Diterima",
    desc: "Pelunasan saat pengiriman tiba di lokasi penerima (simulasi)",
  },
];

export function calculateShippingCost(
  totalKg: number,
  method: ShippingMethod
): number {
  const option = SHIPPING_OPTIONS.find((opt) => opt.value === method);
  const rate = option ? option.ratePerKg : 12000;
  return totalKg * rate;
}

export function validateCheckoutAddress(address: OrderAddress): string | null {
  if (!address.namaPenerima.trim()) {
    return "Nama penerima wajib diisi.";
  }
  const digitsOnly = address.telepon.replace(/\D/g, "");
  if (digitsOnly.length < 9 || digitsOnly.length > 15) {
    return "Nomor telepon tidak valid (minimal 9 digit angka).";
  }
  if (address.alamatLengkap.trim().length < 10) {
    return "Alamat lengkap wajib diisi (minimal 10 karakter).";
  }
  if (!address.kotaProvinsi.trim()) {
    return "Kota / Provinsi tujuan wajib diisi.";
  }
  return null;
}

export function getShippingLabel(method: ShippingMethod): string {
  return (
    SHIPPING_OPTIONS.find((opt) => opt.value === method)?.label ?? "Kargo Reguler"
  );
}

export function getPaymentLabel(method: PaymentMethod): string {
  return (
    PAYMENT_OPTIONS.find((opt) => opt.value === method)?.label ?? "Transfer Bank"
  );
}

export function getOrderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case "menunggu_pembayaran":
      return "Menunggu Pembayaran";
    case "diproses":
      return "Diproses";
    case "dikirim":
      return "Dikirim";
    case "selesai":
      return "Selesai";
  }
}
