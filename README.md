# Valam

Platform B2B minyak nilam Aceh: katalog produk, Certificate of Analysis (CoA) digital, dan traceability asal batch.

Proyek UTS Praktek POPL — Universitas Syiah Kuala.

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

### Sudah Dibuat (Sprint 2: Transaksi & Autentikasi)
- [x] **Login / Register Simulasi** (`VAL-12`): Autentikasi sisi klien (`/login`, `/register`, `AuthContext`, `RequireAuth`, dan status akun pada `Navbar`).
- [x] **Keranjang Belanja** (`VAL-13`): `CartContext` (`localStorage`), validasi MOQ & stok, tombol tambah ke keranjang, ikon keranjang di `Navbar`, dan halaman `/keranjang`.
- [x] **Checkout Simulasi** (`VAL-14`): `OrderContext` (`valam_orders`), halaman `/checkout` dengan simulasi pengiriman & pembayaran, pembuatan pesanan `VAL-ORD-YYYYMMDD-XXXX`, serta halaman `/checkout/sukses`.

### Akan Dibuat (Sprint 2: Lanjutan)
- [ ] **Dashboard Supplier** (`VAL-15`)
- [ ] **Halaman Traceability** (`VAL-16`)
- [ ] **Finalisasi & README** (`VAL-17`)

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## Docker

Image publik: https://hub.docker.com/r/USERNAME/valam

```bash
# jalankan dari Docker Hub
docker run -p 3000:3000 USERNAME/valam:v1-UTS

# atau build sendiri
docker build -t xirenaa/valam:v1-UTS .
docker run -p 3000:3000 xirenaa/valam:v1-UTS
```

Dockerfile memakai tiga tahap: `deps` (npm ci), `builder` (next build, output standalone), `runner` (node:20-alpine, user non-root, hanya berkas hasil build).
