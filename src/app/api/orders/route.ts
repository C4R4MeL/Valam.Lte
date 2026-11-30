import { NextResponse } from "next/server";
import { readJsonObject } from "@/lib/auth-server";
import { calculateShippingCost, validateCheckoutAddress } from "@/lib/checkout";
import { logger } from "@/lib/logger";
import { getProductById } from "@/lib/mock-data";
import {
  generateOrderId,
  isValidPaymentMethod,
  isValidShippingMethod,
  mapDbOrder,
  type DbOrderRow,
} from "@/lib/orders-server";
import { getSession } from "@/lib/session";
import { getSupabase } from "@/lib/supabase-server";
import { withLogging } from "@/lib/with-logging";
import type { OrderAddress, OrderItem, OrderStatus } from "@/types/order";

export const dynamic = "force-dynamic";

const MIN_MOQ_KG = 5;

async function handleGet(): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk melihat pesanan." },
      { status: 401 }
    );
  }

  const supabase = getSupabase();
  let query = supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (session.role === "buyer") {
    query = query.eq("user_id", session.id);
  }

  const { data, error } = await query;
  if (error) {
    throw new Error(`Gagal memuat pesanan: ${error.message}`);
  }

  const orders = ((data ?? []) as DbOrderRow[]).map(mapDbOrder);
  return NextResponse.json({ orders });
}

function parseAddress(raw: unknown): OrderAddress | null {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const namaPenerima =
    typeof obj.namaPenerima === "string" ? obj.namaPenerima.trim() : "";
  const perusahaan =
    typeof obj.perusahaan === "string" && obj.perusahaan.trim()
      ? obj.perusahaan.trim()
      : undefined;
  const telepon = typeof obj.telepon === "string" ? obj.telepon.trim() : "";
  const alamatLengkap =
    typeof obj.alamatLengkap === "string" ? obj.alamatLengkap.trim() : "";
  const kotaProvinsi =
    typeof obj.kotaProvinsi === "string" ? obj.kotaProvinsi.trim() : "";
  const catatan =
    typeof obj.catatan === "string" && obj.catatan.trim()
      ? obj.catatan.trim()
      : undefined;

  return {
    namaPenerima,
    ...(perusahaan ? { perusahaan } : {}),
    telepon,
    alamatLengkap,
    kotaProvinsi,
    ...(catatan ? { catatan } : {}),
  };
}

async function handlePost(request: Request): Promise<Response> {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk membuat pesanan." },
      { status: 401 }
    );
  }

  if (session.role !== "buyer") {
    logger.warn("pembuatan pesanan ditolak karena peran bukan buyer", {
      route: "/api/orders",
      userId: session.id,
      role: session.role,
    });
    return NextResponse.json(
      { error: "Hanya akun buyer yang dapat membuat pesanan." },
      { status: 403 }
    );
  }

  const body = await readJsonObject(request);
  if (!body) {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }

  if (!Array.isArray(body.items) || body.items.length === 0) {
    logger.warn("validasi pesanan gagal: item kosong", {
      route: "/api/orders",
      userId: session.id,
    });
    return NextResponse.json(
      { error: "Daftar item pesanan tidak boleh kosong." },
      { status: 400 }
    );
  }

  const alamat = parseAddress(body.alamat);
  if (!alamat) {
    return NextResponse.json(
      { error: "Data alamat pengiriman tidak valid." },
      { status: 400 }
    );
  }

  const addressError = validateCheckoutAddress(alamat);
  if (addressError) {
    logger.warn("validasi alamat pesanan gagal", {
      route: "/api/orders",
      userId: session.id,
      reason: addressError,
    });
    return NextResponse.json({ error: addressError }, { status: 400 });
  }

  if (!isValidShippingMethod(body.metodePengiriman)) {
    return NextResponse.json(
      { error: "Metode pengiriman tidak valid." },
      { status: 400 }
    );
  }

  if (!isValidPaymentMethod(body.metodePembayaran)) {
    return NextResponse.json(
      { error: "Metode pembayaran tidak valid." },
      { status: 400 }
    );
  }

  const qtyByProductId = new Map<string, number>();
  for (const rawItem of body.items) {
    if (typeof rawItem !== "object" || rawItem === null || Array.isArray(rawItem)) {
      return NextResponse.json(
        { error: "Format item pesanan tidak valid." },
        { status: 400 }
      );
    }
    const entry = rawItem as Record<string, unknown>;
    const productId =
      typeof entry.productId === "string" ? entry.productId.trim() : "";
    const qty = typeof entry.qty === "number" ? entry.qty : Number.NaN;

    if (!productId || !Number.isInteger(qty) || qty <= 0) {
      return NextResponse.json(
        { error: "Kuantitas produk harus berupa bilangan bulat positif." },
        { status: 400 }
      );
    }

    qtyByProductId.set(productId, (qtyByProductId.get(productId) ?? 0) + qty);
  }

  const canonicalItems: OrderItem[] = [];
  let subtotal = 0;
  let totalKg = 0;

  for (const [productId, qty] of Array.from(qtyByProductId.entries())) {
    const product = getProductById(productId);
    if (!product) {
      logger.warn("validasi pesanan gagal: produk tidak ditemukan", {
        route: "/api/orders",
        userId: session.id,
        productId,
      });
      return NextResponse.json(
        { error: "Salah satu produk pada pesanan tidak ditemukan." },
        { status: 400 }
      );
    }

    const moq = Math.max(MIN_MOQ_KG, product.moq_kg);
    if (qty < moq) {
      logger.warn("validasi pesanan gagal: di bawah MOQ", {
        route: "/api/orders",
        userId: session.id,
        productId,
        qty,
        moq,
      });
      return NextResponse.json(
        {
          error: `Minimal pembelian untuk batch ${product.batch_code} adalah ${moq} kg.`,
        },
        { status: 400 }
      );
    }

    if (qty > product.available_volume_kg) {
      logger.warn("stok tidak cukup", {
        route: "/api/orders",
        userId: session.id,
        productId,
        qty,
        stok: product.available_volume_kg,
      });
      return NextResponse.json(
        {
          error: `Stok batch ${product.batch_code} tidak mencukupi (tersedia ${product.available_volume_kg} kg).`,
        },
        { status: 400 }
      );
    }

    canonicalItems.push({
      productId: product.id,
      namaProduk: `Minyak Nilam ${product.batch_code}`,
      supplier: product.supplier_name,
      daerah: `${product.origin_village}, ${product.origin_district}`,
      qty,
      hargaSatuan: product.price_per_kg,
    });

    subtotal += product.price_per_kg * qty;
    totalKg += qty;
  }

  const ongkir = calculateShippingCost(totalKg, body.metodePengiriman);
  const total = subtotal + ongkir;
  const initialStatus: OrderStatus =
    body.metodePembayaran === "cod" ? "diproses" : "menunggu_pembayaran";

  const supabase = getSupabase();
  let insertedRow: DbOrderRow | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const orderId = generateOrderId();
    const { data, error } = await supabase
      .from("orders")
      .insert({
        id: orderId,
        user_id: session.id,
        items: canonicalItems,
        alamat,
        metode_pengiriman: body.metodePengiriman,
        metode_pembayaran: body.metodePembayaran,
        subtotal,
        ongkir,
        total,
        status: initialStatus,
      })
      .select("*")
      .single();

    if (!error && data) {
      insertedRow = data as DbOrderRow;
      break;
    }

    if (error && error.code !== "23505") {
      throw new Error(`Gagal menyimpan pesanan: ${error.message}`);
    }
  }

  if (!insertedRow) {
    throw new Error("Gagal membuat nomor pesanan unik.");
  }

  const order = mapDbOrder(insertedRow);
  logger.info("pesanan berhasil dibuat", {
    route: "/api/orders",
    orderId: order.id,
    userId: session.id,
    total: order.total,
  });

  return NextResponse.json({ order }, { status: 201 });
}

export const GET = withLogging(handleGet, "/api/orders");
export const POST = withLogging(handlePost, "/api/orders");
