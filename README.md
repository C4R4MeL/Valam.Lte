# Valam

Platform B2B minyak nilam Aceh: katalog produk, Certificate of Analysis (CoA) digital, transaksi pesanan, dan traceability asal batch.

Proyek UAS Praktek Pengembangan dan Operasi Perangkat Lunak (POPL) — Universitas Syiah Kuala.

## Link Aplikasi

https://valam-lte.vercel.app

## Tim

| Anggota | NIM |
|---|---|
| Muhammad Farhan Alafif | 2408107010075 |
| Muhammad Yazid Arrazi | 2408107010072 |

## Teknologi

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Recharts, Supabase (PostgreSQL), Route Handlers, `bcryptjs`, `jose`, GitHub Actions, Vercel, Docker.

## Progres Fitur

### Sprint 1 — Fondasi, Katalog & QC
- [x] **Inisialisasi Proyek & Desain Sistem** (`VAL-1`): Setup Next.js 14 (App Router), Tailwind CSS dengan tema Valam, utilitas, dan komponen UI dasar (`Button`, `Badge`, `Card`, `Input`).
- [x] **Containerization / Docker** (`VAL-2`): `Dockerfile` multi-stage (output standalone) dan `docker-compose.yml`.
- [x] **Navbar & Landing Page** (`VAL-3`): Navigasi responsif pada `/`, hero section, alur cara kerja, serta statistik ringkas dari data mock.
- [x] **Halaman Katalog Produk** (`VAL-4`): Daftar batch minyak nilam pada `/katalog` dengan data mock dan komponen `ProductCard`.
- [x] **Pencarian, Filter & Pengurutan** (`VAL-5`): Pencarian teks, filter daerah asal, tier kualitas, batas PA minimum, kepatuhan EUDR, serta pengurutan produk pada `/katalog`.
- [x] **Halaman Detail Produk & Digital CoA** (`VAL-6`): Halaman `/katalog/[id]`, profil mutu (`ParameterGauge` & `RadarChart`), serta `CoAViewer` dengan opsi cetak/simpan PDF.

### Sprint 2 — Transaksi, Dashboard & Traceability
- [x] **Login / Register** (`VAL-12`): Halaman `/login` dan `/register`, proteksi rute `RequireAuth`, serta status akun dan menu peran pada `Navbar`.
- [x] **Keranjang Belanja** (`VAL-13`): `CartContext` (`localStorage`), validasi MOQ & stok, tombol tambah ke keranjang, ikon keranjang di `Navbar`, dan halaman `/keranjang`.
- [x] **Checkout & Konfirmasi Pesanan** (`VAL-14`): Halaman `/checkout` dengan pilihan pengiriman & pembayaran, pembuatan pesanan `VAL-ORD-YYYYMMDD-XXXX`, serta halaman `/checkout/sukses`.
- [x] **Dashboard Supplier** (`VAL-15`): Halaman `/dashboard` untuk peran supplier berisi metrik stok/pesanan, grafik pendapatan & kadar PA (`SalesChart`), tabel pesanan masuk (`OrderTable`) dengan pembaruan status, dan daftar batch (`BatchTable`).
- [x] **Halaman Traceability** (`VAL-16`): Halaman `/traceability/[id]` untuk melacak rantai pasok batch minyak nilam dari kebun hingga pengiriman (`TraceHeader`, `TraceTimeline`, dan ringkasan lokasi asal).
- [x] **Finalisasi & README** (`VAL-17`): Audit akhir lint, TypeScript, build, responsivitas mobile, dan pembaruan dokumentasi proyek.

### Sprint 3 — Backend API, CI/CD, Logging & Deployment
- [x] **CI GitHub Actions** (`VAL-18`): Workflow `.github/workflows/ci.yml` untuk verifikasi lint, typecheck, build Next.js, dan verifikasi Docker build.
- [x] **Logging Server-side** (`VAL-19`): Custom structured JSON logger (`src/lib/logger.ts`), helper `withLogging` (`src/lib/with-logging.ts`), serta endpoint `GET /api/health`.
- [x] **Backend API dengan Supabase** (`VAL-20`): Persistensi pengguna dan pesanan di PostgreSQL Supabase (`public.users`, `public.orders`), autentikasi JWT httpOnly cookie (`valam_session`), serta endpoint `/api/auth/*` dan `/api/orders/*`.
- [x] **Deployment Produksi**: Aplikasi ter-deploy di Vercel (`https://valam-lte.vercel.app`) terhubung dengan branch `main`.

## Akun Demo

Akun demo otomatis di-seed secara idempoten ke tabel `users` di Supabase saat proses login/registrasi (`ensureDemoUsers()`). Gunakan akun berikut pada halaman `/login`:

| Peran | Email | Kata Sandi | Keterangan |
|---|---|---|---|
| Buyer (Pembeli) | `buyer@valam.id` | `valam123` | PT Aroma Nusantara |
| Supplier (Penyuling) | `supplier@valam.id` | `valam123` | Koperasi Nilam Aceh Barat |

### Alur Demo Singkat

1. **Alur Buyer**: Masuk menggunakan `buyer@valam.id` di `/login` → pilih batch pada `/katalog` atau `/katalog/[id]` → tambahkan ke `/keranjang` → selesaikan pemesanan di `/checkout` hingga `/checkout/sukses`.
2. **Alur Supplier**: Masuk menggunakan `supplier@valam.id` di `/login` → buka `/dashboard` → pantau grafik & pesanan masuk → perbarui status pesanan (`PATCH /api/orders/[id]`) → buka `/traceability/[id]` untuk melihat jejak asal batch.

## Arsitektur

### Struktur Folder `src/`

```text
src/
├── app/            # Halaman App Router (/, /katalog, /login, /register, /keranjang, /checkout, /dashboard, /traceability) & Route Handler (/api/*)
├── components/     # Komponen UI dasar (ui/) dan fitur (auth, cart, checkout, dashboard, layout, marketplace, qc, traceability)
├── context/        # React Context sisi klien (AuthContext & OrderContext terhubung API; CartContext via localStorage)
├── lib/            # Utilitas, client Supabase server, manajemen sesi JWT, logger, withLogging, helper checkout/supplier, dan data mock
└── types/          # Definisi tipe TypeScript (auth, cart, order, traceability)
```

### Daftar Endpoint API

| Endpoint | Metode | Akses | Deskripsi |
|---|---|---|---|
| `/api/auth/register` | `POST` | Publik | Registrasi akun baru (`buyer`/`supplier`), hash `bcryptjs`, dan buat cookie sesi `valam_session` |
| `/api/auth/login` | `POST` | Publik | Autentikasi email/password (memanggil `ensureDemoUsers()`) dan buat cookie sesi `valam_session` |
| `/api/auth/logout` | `POST` | Publik | Hapus cookie sesi `valam_session` |
| `/api/auth/me` | `GET` | Publik | Ambil data pengguna aktif dari cookie sesi atau `{ user: null }` |
| `/api/orders` | `GET` | Terautentikasi | Buyer melihat pesanannya sendiri; supplier melihat seluruh pesanan (urut terbaru) |
| `/api/orders` | `POST` | Buyer | Validasi item (MOQ & stok), hitung ulang `subtotal`/`ongkir`/`total` di server, buat pesanan |
| `/api/orders/[id]` | `PATCH` | Supplier | Perbarui status pesanan (`menunggu_pembayaran`, `diproses`, `dikirim`, `selesai`) |
| `/api/health` | `GET` | Publik | Cek status layanan (`{ status: "ok", time }`) |

### Skema Tabel Database (Supabase PostgreSQL)

Row Level Security (RLS) aktif pada kedua tabel tanpa policy publik; seluruh akses dilakukan di server melalui `SUPABASE_SERVICE_ROLE_KEY`.

- **`public.users`**: `id` (PK), `nama`, `email` (unik), `role` (`buyer` | `supplier`), `perusahaan` (opsional), `password_hash`, `created_at`.
- **`public.orders`**: `id` (PK, format `VAL-ORD-YYYYMMDD-XXXX`), `user_id` (referensi `users.id`), `items` (`jsonb`), `alamat` (`jsonb`), `metode_pengiriman`, `metode_pembayaran`, `subtotal`, `ongkir`, `total`, `status`, `created_at`.

## Konfigurasi Environment

Salin file contoh environment sebelum menjalankan aplikasi secara lokal:

```bash
cp .env.example .env.local
```

Isi variabel berikut pada `.env.local` (jangan pernah commit `.env.local` ke repositori):

| Variabel | Keterangan |
|---|---|
| `SUPABASE_URL` | URL proyek Supabase Anda |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key Supabase untuk akses database server-side |
| `AUTH_SECRET` | Secret acak (minimal 32 karakter) untuk menandatangani token sesi JWT (`HS256`) |
| `LOG_LEVEL` | Level minimum log server (`debug`, `info`, `warn`, `error`; default `info`) |

## Menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000.

## CI/CD

Integrasi dan deployment otomatis dijalankan melalui GitHub Actions dan Vercel:

- **GitHub Actions** (`.github/workflows/ci.yml`): Berjalan otomatis pada setiap `push` dan `pull_request` ke `main` dengan `permissions: contents: read` dan `concurrency` untuk membatalkan run lama pada ref yang sama.
  - Job `lint-build`: Memasang dependensi (`npm ci`), lalu menjalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` dengan variabel environment dummy agar build tidak bergantung pada rahasia asli.
  - Job `docker-build` (`needs: lint-build`): Membangun image menggunakan Docker Buildx (`push: false`, tag `valam:ci`) untuk memastikan `Dockerfile` tetap valid.
- **Deployment Vercel**: Setiap pembaruan pada branch `main` di-deploy otomatis ke produksi pada https://valam-lte.vercel.app.

## Logging

Aplikasi menggunakan custom structured JSON logger di sisi server (`src/lib/logger.ts`) tanpa library eksternal:

- **Level Log**: `debug`, `info`, `warn`, dan `error` (level minimum diatur melalui `LOG_LEVEL`, default `info`).
- **Redaksi Otomatis**: Field sensitif pada context (`password`, `token`, `authorization`, `cookie`, `key`) disamarkan secara rekursif menjadi `"[REDACTED]"`.
- **Context & Wrapper**: Mendukung `logger.child({ route })` serta helper `withLogging(handler, routeName)` (`src/lib/with-logging.ts`) untuk mencatat masuknya request, mengukur durasi (`durationMs`), status respons, dan menangkap error tak terduga (status `500`).

Contoh output satu baris JSON:

```json
{"timestamp":"2026-12-01T00:16:21.216Z","level":"info","message":"request selesai","route":"/api/health","method":"GET","status":200,"durationMs":3}
```

## Docker

Image publik: https://hub.docker.com/r/xirenaa/valam

Pastikan variabel environment pada `.env.local` sudah terisi, lalu berikan ke kontainer melalui `--env-file .env.local`:

```bash
# jalankan dari Docker Hub
docker run -p 3000:3000 --env-file .env.local xirenaa/valam:v1-UAS

# atau build sendiri
docker build -t xirenaa/valam:v1-UAS .
docker run -p 3000:3000 --env-file .env.local xirenaa/valam:v1-UAS
```

Dockerfile memakai tiga tahap: `deps` (npm ci), `builder` (next build, output standalone), `runner` (node:20-alpine, user non-root, hanya berkas hasil build).

## Alur Git & Scrum

- **Format Branch**: `feat_<nama-fitur>/DD-MM-YYYY` dari `main`.
- **Format Commit**: `<tipe>: <deskripsi huruf kecil> VAL-<n>` (`feat`, `chore`, atau `style`).
- **Pull Request**: Setiap fitur digabungkan ke `main` melalui Pull Request dengan merge commit.
- **Pembagian Sprint**:
  - **Sprint 1 (`VAL-1` – `VAL-6`)**: Inisialisasi proyek, Docker, landing page, katalog produk, pencarian/filter, serta detail produk & Digital CoA.
  - **Sprint 2 (`VAL-12` – `VAL-17`)**: Autentikasi, keranjang belanja, checkout & pesanan, dashboard supplier, traceability batch, serta finalisasi & dokumentasi.
  - **Sprint 3 (`VAL-18` – `VAL-20`)**: CI GitHub Actions, structured logging server-side, serta integrasi Backend API & database Supabase.
