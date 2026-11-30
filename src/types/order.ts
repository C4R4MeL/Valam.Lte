export type OrderStatus =
  | "menunggu_pembayaran"
  | "diproses"
  | "dikirim"
  | "selesai";

export type ShippingMethod = "reguler" | "ekspres";

export type PaymentMethod = "transfer_bank" | "virtual_account" | "cod";

export type OrderAddress = {
  /** Nama lengkap penerima paket */
  namaPenerima: string;
  /** Nama perusahaan atau instansi pembeli (opsional) */
  perusahaan?: string;
  /** Nomor telepon aktif penerima */
  telepon: string;
  /** Alamat jalan, nomor rumah/gedung, dan patokan pengiriman */
  alamatLengkap: string;
  /** Kota/kabupaten dan provinsi tujuan pengiriman */
  kotaProvinsi: string;
  /** Catatan tambahan untuk supplier atau kurir (opsional) */
  catatan?: string;
};

export type OrderItem = {
  /** ID produk/batch pada data mock */
  productId: string;
  /** Nama tampilan produk (kode batch dan jenis minyak nilam) */
  namaProduk: string;
  /** Nama supplier pemilik batch (digunakan oleh Dashboard Supplier VAL-15) */
  supplier: string;
  /** Daerah asal batch (desa dan kabupaten) */
  daerah: string;
  /** Kuantitas pembelian dalam satuan kilogram (kg) */
  qty: number;
  /** Harga satuan per kilogram saat pesanan dibuat (IDR) */
  hargaSatuan: number;
};

export type Order = {
  /** Nomor pesanan unik berformat VAL-ORD-YYYYMMDD-XXXX */
  id: string;
  /** ID akun buyer pembuat pesanan */
  userId: string;
  /** Daftar batch produk yang dipesan */
  items: OrderItem[];
  /** Informasi penerima dan alamat tujuan pengiriman */
  alamat: OrderAddress;
  /** Metode pengiriman yang dipilih */
  metodePengiriman: ShippingMethod;
  /** Metode pembayaran simulasi yang dipilih */
  metodePembayaran: PaymentMethod;
  /** Total harga seluruh item sebelum ongkos kirim (IDR) */
  subtotal: number;
  /** Ongkos kirim simulasi berdasarkan total berat dan metode pengiriman (IDR) */
  ongkir: number;
  /** Total tagihan akhir = subtotal + ongkir (IDR) */
  total: number;
  /** Status pemrosesan pesanan */
  status: OrderStatus;
  /** Waktu pembuatan pesanan dalam format ISO 8601 */
  createdAt: string;
};

export type CreateOrderInput = Omit<Order, "id" | "status" | "createdAt"> & {
  status?: OrderStatus;
};
