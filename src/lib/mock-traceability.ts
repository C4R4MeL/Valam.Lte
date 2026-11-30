import { products, type Product } from "@/lib/mock-data";
import type { BatchTraceability, TraceStage } from "@/types/traceability";

type TraceabilitySeed = {
  productId: string;
  kelompokTani: string;
  koordinat: string;
  ketinggian: string;
  luasLahan: string;
  tanggalPanen: string;
  tanggalPengeringan: string;
  tanggalPenyulingan: string;
  lokasiPenyulingan: string;
  metodePenyulingan: string;
  tanggalPengemasan: string;
  tanggalPengiriman: string;
  lokasiGudang: string;
  catatanEudr?: string;
};

const traceabilitySeeds: TraceabilitySeed[] = [
  {
    productId: "1",
    kelompokTani: "Poktan Sejahtera Pasi Mali",
    koordinat: "4.2412° LU, 96.1824° BT",
    ketinggian: "180 mdpl",
    luasLahan: "14,2 ha",
    tanggalPanen: "2026-06-08",
    tanggalPengeringan: "2026-06-11",
    tanggalPenyulingan: "2026-06-15",
    lokasiPenyulingan: "Unit Penyulingan Pasi Mali, Aceh Barat",
    metodePenyulingan: "Ketel Uap Stainless Steel (Steam Distillation)",
    tanggalPengemasan: "2026-06-21",
    tanggalPengiriman: "2026-06-22",
    lokasiGudang: "Gudang Konsolidasi Meulaboh, Aceh Barat",
    catatanEudr:
      "Poligon lahan terverifikasi bebas deforestasi pasca-2020 melalui pemetaan GPS partisipatif Koperasi Nilam Aceh Barat.",
  },
  {
    productId: "2",
    kelompokTani: "Poktan Harapan Pante Ceureumen",
    koordinat: "4.3318° LU, 96.2640° BT",
    ketinggian: "210 mdpl",
    luasLahan: "8,5 ha",
    tanggalPanen: "2026-06-10",
    tanggalPengeringan: "2026-06-13",
    tanggalPenyulingan: "2026-06-17",
    lokasiPenyulingan: "Sentra Penyulingan Pante Ceureumen, Aceh Barat",
    metodePenyulingan: "Kukus Bertekanan Rendah (Ketel Besi Lapis)",
    tanggalPengemasan: "2026-06-22",
    tanggalPengiriman: "2026-06-23",
    lokasiGudang: "Gudang Tani Makmur Jaya, Meulaboh",
  },
  {
    productId: "3",
    kelompokTani: "Poktan Rimba Terangun",
    koordinat: "3.9480° LU, 97.1255° BT",
    ketinggian: "980 mdpl",
    luasLahan: "18,0 ha",
    tanggalPanen: "2026-06-16",
    tanggalPengeringan: "2026-06-19",
    tanggalPenyulingan: "2026-06-24",
    lokasiPenyulingan: "Unit Atsiri Terangun, Gayo Lues",
    metodePenyulingan: "Ketel Uap Langsung Stainless Steel",
    tanggalPengemasan: "2026-06-29",
    tanggalPengiriman: "2026-06-30",
    lokasiGudang: "Hub Logistik Blangkejeren, Gayo Lues",
  },
  {
    productId: "4",
    kelompokTani: "Poktan Lestari Kluet Utara",
    koordinat: "3.1465° LU, 97.3182° BT",
    ketinggian: "120 mdpl",
    luasLahan: "11,4 ha",
    tanggalPanen: "2026-06-05",
    tanggalPengeringan: "2026-06-08",
    tanggalPenyulingan: "2026-06-12",
    lokasiPenyulingan: "Rumah Suling Kluet Utara, Aceh Selatan",
    metodePenyulingan: "Ketel Uap Stainless Steel (Fraksinasi Awal)",
    tanggalPengemasan: "2026-06-19",
    tanggalPengiriman: "2026-06-20",
    lokasiGudang: "Gudang Ekspor Tapaktuan, Aceh Selatan",
    catatanEudr:
      "Memenuhi standar EUDR dengan koordinat poligon kebun rakyat tersertifikasi dan catatan rantai pasok tertutup.",
  },
  {
    productId: "5",
    kelompokTani: "Poktan Tani Jaya Peudada",
    koordinat: "5.1820° LU, 96.5914° BT",
    ketinggian: "95 mdpl",
    luasLahan: "16,0 ha",
    tanggalPanen: "2026-06-11",
    tanggalPengeringan: "2026-06-14",
    tanggalPenyulingan: "2026-06-18",
    lokasiPenyulingan: "Sentra Suling Peudada, Bireuen",
    metodePenyulingan: "Ketel Uap Terbuka (Water & Steam Distillation)",
    tanggalPengemasan: "2026-06-23",
    tanggalPengiriman: "2026-06-24",
    lokasiGudang: "Gudang Koperasi Bireuen",
  },
  {
    productId: "6",
    kelompokTani: "Poktan Sinar Lhok Ketapang",
    koordinat: "3.2610° LU, 97.2045° BT",
    ketinggian: "145 mdpl",
    luasLahan: "9,8 ha",
    tanggalPanen: "2026-06-18",
    tanggalPengeringan: "2026-06-21",
    tanggalPenyulingan: "2026-06-25",
    lokasiPenyulingan: "Unit Penyulingan Lhok Ketapang, Aceh Selatan",
    metodePenyulingan: "Ketel Uap Stainless Steel",
    tanggalPengemasan: "2026-07-01",
    tanggalPengiriman: "2026-07-02",
    lokasiGudang: "Gudang Konsolidasi Aceh Selatan",
    catatanEudr:
      "Terdaftar dalam registrasi lahan EUDR Koperasi Nilam Aceh Selatan dengan audit kepatuhan tahunan.",
  },
  {
    productId: "7",
    kelompokTani: "Poktan Dataran Tinggi Takengon",
    koordinat: "4.6215° LU, 96.8421° BT",
    ketinggian: "1.220 mdpl",
    luasLahan: "10,6 ha",
    tanggalPanen: "2026-06-15",
    tanggalPengeringan: "2026-06-18",
    tanggalPenyulingan: "2026-06-22",
    lokasiPenyulingan: "Sentra Atsiri Takengon Barat, Aceh Tengah",
    metodePenyulingan: "Ketel Uap Stainless Steel (Suhu Terkendali)",
    tanggalPengemasan: "2026-06-29",
    tanggalPengiriman: "2026-06-30",
    lokasiGudang: "Gudang Koperasi Atsiri Gayo, Takengon",
    catatanEudr:
      "Budidaya agroforestri dataran tinggi Gayo terverifikasi bebas alih fungsi hutan primer (EUDR Compliant).",
  },
  {
    productId: "8",
    kelompokTani: "Poktan Wih Pesam Mandiri",
    koordinat: "4.7492° LU, 96.8150° BT",
    ketinggian: "1.140 mdpl",
    luasLahan: "7,4 ha",
    tanggalPanen: "2026-06-14",
    tanggalPengeringan: "2026-06-17",
    tanggalPenyulingan: "2026-06-21",
    lokasiPenyulingan: "Unit Penyulingan Wih Pesam, Bener Meriah",
    metodePenyulingan: "Ketel Uap Modular Stainless Steel",
    tanggalPengemasan: "2026-06-28",
    tanggalPengiriman: "2026-06-29",
    lokasiGudang: "Gudang Pengumpulan Redelong, Bener Meriah",
  },
  {
    productId: "9",
    kelompokTani: "Poktan Pesisir Singkil Barat",
    koordinat: "2.3540° LU, 97.7820° BT",
    ketinggian: "45 mdpl",
    luasLahan: "9,0 ha",
    tanggalPanen: "2026-06-13",
    tanggalPengeringan: "2026-06-16",
    tanggalPenyulingan: "2026-06-20",
    lokasiPenyulingan: "Sentra Suling Singkil Barat, Aceh Singkil",
    metodePenyulingan: "Ketel Kukus Tradisional Modifikasi",
    tanggalPengemasan: "2026-06-27",
    tanggalPengiriman: "2026-06-28",
    lokasiGudang: "Gudang Transit Aceh Singkil",
  },
  {
    productId: "10",
    kelompokTani: "Poktan Lembah Terangun",
    koordinat: "3.9210° LU, 97.1480° BT",
    ketinggian: "920 mdpl",
    luasLahan: "13,2 ha",
    tanggalPanen: "2026-06-12",
    tanggalPengeringan: "2026-06-15",
    tanggalPenyulingan: "2026-06-19",
    lokasiPenyulingan: "Unit Suling KUD Makmur, Terangun",
    metodePenyulingan: "Ketel Uap Langsung",
    tanggalPengemasan: "2026-06-26",
    tanggalPengiriman: "2026-06-27",
    lokasiGudang: "Gudang KUD Makmur Sejahtera, Gayo Lues",
  },
];

function formatTestedDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  return isoDate.slice(0, 10);
}

function buildStages(product: Product, seed: TraceabilitySeed): TraceStage[] {
  const isVerifiedBatch = product.status === "VERIFIED";
  const labDate = formatTestedDate(product.tested_at);
  const certNo = `COA/VAL/${product.batch_code}`;

  return [
    {
      id: `${product.id}-panen`,
      tahap: "panen",
      judul: "Panen Daun Nilam",
      tanggal: seed.tanggalPanen,
      lokasi: `Desa ${product.origin_village}, Kab. ${product.origin_district}, Aceh`,
      pelaku: seed.kelompokTani,
      keterangan:
        "Pemanenan daun dan ranting nilam (Pogostemon cablin) usia panen optimal 6–7 bulan dengan pemilahan bahan bebas gulma.",
      status: "terverifikasi",
      detail: [
        { label: "Kelompok Tani", value: seed.kelompokTani },
        { label: "Kabupaten", value: product.origin_district },
        { label: "Luas Lahan", value: seed.luasLahan },
      ],
    },
    {
      id: `${product.id}-pengeringan`,
      tahap: "pengeringan",
      judul: "Pengeringan & Pelayuan",
      tanggal: seed.tanggalPengeringan,
      lokasi: `Bangsal Pengeringan ${product.origin_village}, ${product.origin_district}`,
      pelaku: seed.kelompokTani,
      keterangan:
        "Pelayuan ternaungi selama 3 hari hingga kadar air daun turun merata sebelum masuk ketel penyulingan.",
      status: "terverifikasi",
      detail: [
        { label: "Metode", value: "Pengeringan ternaungi (shade drying)" },
        { label: "Durasi", value: "72 jam" },
      ],
    },
    {
      id: `${product.id}-penyulingan`,
      tahap: "penyulingan",
      judul: "Penyulingan Minyak Nilam",
      tanggal: seed.tanggalPenyulingan,
      lokasi: seed.lokasiPenyulingan,
      pelaku: product.supplier_name,
      keterangan:
        "Ekstraksi minyak atsiri menggunakan uap air bertekanan terkendali dan pemisahan fraksi air-minyak di separator.",
      status: "terverifikasi",
      detail: [
        { label: "Metode", value: seed.metodePenyulingan },
        { label: "Volume Batch", value: `${product.available_volume_kg} kg` },
      ],
    },
    {
      id: `${product.id}-uji-lab`,
      tahap: "uji_lab",
      judul: "Uji Laboratorium & CoA",
      tanggal: labDate,
      lokasi: "Atsiri Research Center (ARC) USK, Banda Aceh",
      pelaku: "Laboratorium Pengujian Mutu ARC USK",
      keterangan: isVerifiedBatch
        ? `Pengujian GC-MS dan parameter fisiko-kimia selesai. Kadar Patchouli Alcohol (PA) tercatat ${product.pa_percentage}% dan kadar air ${product.moisture}%.`
        : "Sampel batch sedang menjalani pengujian GC-MS dan parameter fisiko-kimia di laboratorium ARC USK.",
      status: isVerifiedBatch ? "terverifikasi" : "dalam_proses",
      detail: isVerifiedBatch
        ? [
            { label: "No. CoA", value: certNo },
            { label: "Hasil PA", value: `${product.pa_percentage}%` },
            { label: "Kadar Air", value: `${product.moisture}%` },
          ]
        : [
            { label: "Laboratorium", value: "ARC USK Banda Aceh" },
            { label: "Status", value: "Analisis GC-MS berlangsung" },
          ],
    },
    {
      id: `${product.id}-pengemasan`,
      tahap: "pengemasan",
      judul: "Pengemasan & Penyegelan",
      tanggal: isVerifiedBatch ? seed.tanggalPengemasan : null,
      lokasi: seed.lokasiGudang,
      pelaku: product.supplier_name,
      keterangan: isVerifiedBatch
        ? "Pengemasan ke dalam drum HDPE/epoxy food-grade bersegel bernomor seri dan pelabelan QR traceability."
        : "Menunggu penerbitan Certificate of Analysis sebelum penyegelan drum standar ekspor.",
      status: isVerifiedBatch ? "terverifikasi" : "menunggu",
      detail: isVerifiedBatch
        ? [
            { label: "Kemasan", value: "Drum HDPE / Epoxy Food-Grade" },
            { label: "Kode Segel", value: `SEAL-${product.batch_code}` },
          ]
        : undefined,
    },
    {
      id: `${product.id}-pengiriman`,
      tahap: "pengiriman",
      judul: "Kesiapan Pengiriman B2B",
      tanggal: isVerifiedBatch ? seed.tanggalPengiriman : null,
      lokasi: `${seed.lokasiGudang} → Pelabuhan Belawan / Banda Aceh`,
      pelaku: "Mitra Logistik Valam",
      keterangan: isVerifiedBatch
        ? "Batch siap dikirim sesuai pesanan B2B dengan dokumen CoA digital dan manifest asal-usul Aceh."
        : "Dijadwalkan setelah proses pengemasan dan verifikasi mutu selesai.",
      status: isVerifiedBatch ? "terverifikasi" : "menunggu",
      detail: isVerifiedBatch
        ? [
            { label: "MOQ Pengiriman", value: `${product.moq_kg} kg` },
            { label: "Status Stok", value: `${product.available_volume_kg} kg siap kirim` },
          ]
        : undefined,
    },
  ];
}

const traceabilityMap: Map<string, BatchTraceability> = new Map(
  traceabilitySeeds.flatMap((seed) => {
    const product = products.find((p) => p.id === seed.productId);
    if (!product) return [];

    const record: BatchTraceability = {
      productId: product.id,
      batchCode: product.batch_code,
      asal: {
        desa: product.origin_village,
        kabupaten: product.origin_district,
        provinsi: "Aceh",
        kelompokTani: seed.kelompokTani,
        koordinat: seed.koordinat,
        ketinggian: seed.ketinggian,
        luasLahan: seed.luasLahan,
      },
      tahapan: buildStages(product, seed),
      ...(seed.catatanEudr ? { catatanEudr: seed.catatanEudr } : {}),
    };

    return [[product.id, record]];
  })
);

export function getTraceability(productId: string): BatchTraceability | undefined {
  if (!productId) return undefined;
  return traceabilityMap.get(productId);
}
