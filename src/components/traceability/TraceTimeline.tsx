import {
  Building2,
  Calendar,
  CheckCircle2,
  CircleDashed,
  Clock,
  Flame,
  type LucideIcon,
  MapPin,
  Microscope,
  PackageCheck,
  Sprout,
  Sun,
  Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  TraceStage,
  TraceStageStatus,
  TraceStageType,
} from "@/types/traceability";

const STAGE_ICON_MAP: Record<TraceStageType, LucideIcon> = {
  panen: Sprout,
  pengeringan: Sun,
  penyulingan: Flame,
  uji_lab: Microscope,
  pengemasan: PackageCheck,
  pengiriman: Truck,
};

const STATUS_STYLE_MAP: Record<
  TraceStageStatus,
  {
    label: string;
    badgeClass: string;
    nodeClass: string;
    StatusIcon: LucideIcon;
  }
> = {
  terverifikasi: {
    label: "Terverifikasi",
    badgeClass: "border-valam-green-200 bg-valam-green-50 text-valam-green-700",
    nodeClass: "border-valam-green-500 bg-valam-green-50 text-valam-green-600",
    StatusIcon: CheckCircle2,
  },
  dalam_proses: {
    label: "Dalam Proses",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-700",
    nodeClass: "border-amber-500 bg-amber-50 text-amber-600",
    StatusIcon: Clock,
  },
  menunggu: {
    label: "Menunggu",
    badgeClass: "border-zinc-200 bg-zinc-50 text-zinc-600",
    nodeClass: "border-zinc-300 bg-zinc-50 text-zinc-400",
    StatusIcon: CircleDashed,
  },
};

function formatStageDate(dateStr: string | null): string {
  if (!dateStr) return "Menunggu jadwal";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function TraceTimeline({ stages }: { stages: TraceStage[] }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-8">
      <div className="mb-6 border-b border-zinc-100 pb-4">
        <h2 className="text-xl font-bold text-primary">Linimasa Rantai Pasok</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Rekam jejak berurutan dari kebun nilam Aceh hingga kesiapan pengiriman B2B.
        </p>
      </div>

      <ol className="relative space-y-6">
        {stages.map((stage, index) => {
          const StageIcon = STAGE_ICON_MAP[stage.tahap];
          const statusConfig = STATUS_STYLE_MAP[stage.status];
          const StatusIcon = statusConfig.StatusIcon;
          const isLast = index === stages.length - 1;

          return (
            <li key={stage.id} className="relative flex gap-4 sm:gap-5">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-5 top-11 bottom-[-24px] w-0.5",
                    stage.status === "terverifikasi" ? "bg-valam-green-200" : "bg-zinc-200"
                  )}
                />
              )}

              <div
                className={cn(
                  "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2",
                  statusConfig.nodeClass
                )}
              >
                <StageIcon className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1 rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Tahap {index + 1}
                    </span>
                    <h3 className="text-base font-bold text-foreground sm:text-lg">
                      {stage.judul}
                    </h3>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
                      statusConfig.badgeClass
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {statusConfig.label}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-valam-gold-500" />
                    {formatStageDate(stage.tanggal)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-valam-green-500" />
                    {stage.lokasi}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-zinc-500" />
                    {stage.pelaku}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-zinc-700">
                  {stage.keterangan}
                </p>

                {stage.detail && stage.detail.length > 0 && (
                  <dl className="mt-4 grid gap-2 border-t border-zinc-200/70 pt-3 sm:grid-cols-3">
                    {stage.detail.map((item) => (
                      <div key={item.label} className="rounded-lg bg-white px-3 py-2 border border-zinc-100">
                        <dt className="text-[11px] font-medium text-muted-foreground">
                          {item.label}
                        </dt>
                        <dd className="mt-0.5 text-xs font-semibold text-foreground">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
