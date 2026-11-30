export type TraceStageType =
  | "panen"
  | "pengeringan"
  | "penyulingan"
  | "uji_lab"
  | "pengemasan"
  | "pengiriman";

export type TraceStageStatus = "terverifikasi" | "dalam_proses" | "menunggu";

export type TraceStageDetail = {
  label: string;
  value: string;
};

export type TraceStage = {
  id: string;
  tahap: TraceStageType;
  judul: string;
  tanggal: string | null;
  lokasi: string;
  pelaku: string;
  keterangan: string;
  status: TraceStageStatus;
  detail?: TraceStageDetail[];
};

export type TraceabilityOriginSummary = {
  desa: string;
  kabupaten: string;
  provinsi: string;
  kelompokTani: string;
  koordinat: string;
  ketinggian: string;
  luasLahan: string;
};

export type BatchTraceability = {
  productId: string;
  batchCode: string;
  asal: TraceabilityOriginSummary;
  tahapan: TraceStage[];
  catatanEudr?: string;
};
