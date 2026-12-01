import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/auth-server";
import { logger } from "@/lib/logger";
import {
  isValidOrderStatus,
  mapDbOrder,
  type DbOrderRow,
} from "@/lib/orders-server";
import { getSession } from "@/lib/session";
import { getSupabase } from "@/lib/supabase-server";
import { withLogging } from "@/lib/with-logging";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: { id: string };
};

async function handlePatch(
  request: Request,
  context: RouteContext
): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  if (session.role !== "supplier") {
    logger.warn("ubah status pesanan ditolak karena peran bukan supplier", {
      route: "/api/orders/[id]",
      userId: session.id,
      role: session.role,
      orderId: context.params.id,
    });
    return NextResponse.json(
      { error: "Hanya akun supplier yang dapat mengubah status pesanan." },
      { status: 403 }
    );
  }

  const body = await readJsonObject(request);
  if (!body || !isValidOrderStatus(body.status)) {
    return NextResponse.json(
      { error: "Status pesanan tidak valid." },
      { status: 400 }
    );
  }

  const orderId = context.params.id;
  const nextStatus = body.status;
  const supabase = getSupabase();

  const { data: existing, error: selectError } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .maybeSingle();

  if (selectError) {
    throw new Error(`Gagal memeriksa pesanan: ${selectError.message}`);
  }

  if (!existing) {
    return NextResponse.json(
      { error: "Pesanan tidak ditemukan." },
      { status: 404 }
    );
  }

  const { data: updated, error: updateError } = await supabase
    .from("orders")
    .update({ status: nextStatus })
    .eq("id", orderId)
    .select("*")
    .single();

  if (updateError || !updated) {
    throw new Error(
      `Gagal memperbarui status pesanan: ${updateError?.message ?? "data kosong"}`
    );
  }

  logger.info("status pesanan diperbarui", {
    route: "/api/orders/[id]",
    orderId,
    dari: String(existing.status),
    ke: nextStatus,
  });

  return NextResponse.json({ order: mapDbOrder(updated as DbOrderRow) });
}

export const PATCH = withLogging(handlePatch, "/api/orders/[id]");
