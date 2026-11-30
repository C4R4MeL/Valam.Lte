# Valam

Platform B2B minyak nilam Aceh: katalog produk, Certificate of Analysis (CoA) digital, dan traceability asal batch.

Proyek UAS Praktek Pengembangan dan Operasi Perangkat Lunak (POPL) — Universitas Syiah Kuala.

## Tim

| Anggota | NIM |
|---|---|
| (Muhammad Farhan Alafif) | (2408107010075) |
| (Muhammad Yazid Arrazi) | (2408107010072) |

## Teknologi

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Recharts.

## Progres Fitur

### Sudah Dibuat (Sprint 1)
- [x] **Inisialisasi Proyek & Desain Sistem** (`VAL-1`): Setup Next.js 14 (App Router), Tailwind CSS dengan tema Valam, utilitas, dan komponen UI dasar (`Button`, `Badge`, `Card`, `Input`).
- [x] **Containerization / Docker** (`VAL-2`): `Dockerfile` multi-stage (output standalone) dan `docker-compose.yml`.
- [x] **Navbar & Landing Page** (`VAL-3`): Navigasi responsif (`/` dan `/katalog`), hero section, alur cara kerja, serta statistik ringkas dari data mock.
- [x] **Halaman Katalog Produk** (`VAL-4`): Daftar batch minyak nilam pada `/katalog` dengan data mock dan komponen `ProductCard`.
- [x] **Pencarian, Filter & Pengurutan** (`VAL-5`): Pencarian teks, filter daerah asal, tier kualitas, batas PA minimum, kepatuhan EUDR, serta pengurutan produk.
- [x] **Halaman Detail Produk & Digital CoA** (`VAL-6`): Halaman `/katalog/[id]`, profil mutu (`ParameterGauge` & `RadarChart`), serta `CoAViewer` dengan opsi cetak/simpan PDF.

### Sudah Dibuat (Sprint 2: Transaksi, Autentikasi & Traceability)
- [x] **Login / Register Simulasi** (`VAL-12`): Autentikasi sisi klien (`/login`, `/register`, `AuthContext`, `RequireAuth`, dan status akun pada `Navbar`).
- [x] **Keranjang Belanja** (`VAL-13`): `CartContext` (`localStorage`), validasi MOQ & stok, tombol tambah ke keranjang, ikon keranjang di `Navbar`, dan halaman `/keranjang`.
- [x] **Checkout Simulasi** (`VAL-14`): `OrderContext` (`valam_orders`), halaman `/checkout` dengan simulasi pengiriman & pembayaran, pembuatan pesanan `VAL-ORD-YYYYMMDD-XXXX`, serta halaman `/checkout/sukses`.
- [x] **Dashboard Supplier** (`VAL-15`): Halaman `/dashboard` terproteksi untuk role supplier berisi ringkasan metrik, grafik pendapatan & kadar PA (`SalesChart`), tabel pesanan masuk (`OrderTable`) dengan ubah status langsung, dan daftar batch (`BatchTable`).
- [x] **Halaman Traceability** (`VAL-16`): Halaman `/traceability/[id]` untuk melacak rekam jejak rantai pasok batch minyak nilam dari kebun hingga pengiriman (`TraceHeader`, `TraceTimeline`, dan ringkasan lokasi asal).
- [x] **Finalisasi & README** (`VAL-17`): Audit akhir lint, TypeScript, build, responsivitas mobile, dan pembaruan dokumentasi proyek.

## Akun Demo

Aplikasi berjalan penuh di sisi klien menggunakan data mock dan `localStorage` (tanpa backend). Gunakan akun berikut pada halaman `/login`:

| Peran | Email | Kata Sandi | Keterangan |
|---|---|---|---|
| Buyer (Pembeli) | `buyer@valam.id` | `valam123` | PT Aroma Nusantara |
| Supplier (Penyuling) | `supplier@valam.id` | `valam123` | Koperasi Nilam Aceh Barat |

### Alur Demo Singkat

1. **Alur Buyer**: Masuk menggunakan `buyer@valam.id` di `/login` → pilih batch pada `/katalog` atau `/katalog/[id]` → tambahkan ke `/keranjang` → selesaikan simulasi pemesanan di `/checkout` hingga `/checkout/sukses`.
2. **Alur Supplier**: Masuk menggunakan `supplier@valam.id` di `/login` → buka `/dashboard` → pantau grafik & pesanan masuk → ubah status pesanan → buka `/traceability/[id]` untuk melihat jejak asal batch.

## Struktur Folder & Rute Utama

```text
src/
├── app/            # Rute App Router (landing, katalog, auth, transaksi, dashboard, traceability)
├── components/     # Komponen UI dasar & fitur (auth, cart, checkout, dashboard, layout, marketplace, qc, traceability)
├── context/        # React Context sisi klien (AuthContext, CartContext, OrderContext)
├── lib/            # Utilitas, helper filter/checkout/supplier, serta data mock
└── types/          # Definisi tipe TypeScript (auth, cart, order, traceability)
```

| Rute | Deskripsi |
|---|---|
| `/` | Landing page, alur cara kerja, dan statistik ringkas |
| `/katalog` | Katalog batch minyak nilam dengan pencarian, filter, dan pengurutan |
| `/katalog/[id]` | Detail batch, profil mutu (`ParameterGauge` & `RadarChart`), dan `CoAViewer` |
| `/traceability/[id]` | Linimasa rantai pasok dan informasi lokasi asal batch |
| `/login`, `/register` | Halaman masuk dan pendaftaran akun simulasi |
| `/keranjang` | Keranjang belanja buyer dengan validasi MOQ dan stok |
| `/checkout`, `/checkout/sukses` | Simulasi pengiriman, pembayaran, dan konfirmasi pesanan |
| `/dashboard` | Dashboard supplier untuk mengelola batch dan status pesanan |

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Docker

Image publik: https://hub.docker.com/r/xirenaa/valam

```bash
# jalankan dari Docker Hub
docker run -p 3000:3000 xirenaa/valam:v1-UAS

# atau build sendiri
docker build -t xirenaa/valam:v1-UAS .
docker run -p 3000:3000 xirenaa/valam:v1-UAS
```

Dockerfile memakai tiga tahap: `deps` (npm ci), `builder` (next build, output standalone), `runner` (node:20-alpine, user non-root, hanya berkas hasil build).

## Alur Git & Scrum

- **Format Branch**: `feat_<nama-fitur>/DD-MM-YYYY` dari `main`.
- **Format Commit**: `<tipe>: <deskripsi huruf kecil> VAL-<n>` (`feat`, `chore`, atau `style`).
- **Pull Request**: Setiap fitur digabungkan ke `main` melalui Pull Request dengan merge commit.
- **Pembagian Sprint**:
  - **Sprint 1 (`VAL-1` – `VAL-6`)**: Inisialisasi proyek, Docker, landing page, katalog produk, pencarian/filter, serta detail produk & Digital CoA.
  - **Sprint 2 (`VAL-12` – `VAL-17`)**: Autentikasi simulasi, keranjang belanja, checkout & pesanan, dashboard supplier, traceability batch, serta finalisasi & dokumentasi.
