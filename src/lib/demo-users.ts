import bcrypt from "bcryptjs";
import { mockUsers } from "@/lib/mock-users";
import { getSupabase } from "@/lib/supabase-server";

/**
 * Memastikan akun demo (buyer@valam.id dan supplier@valam.id) tersedia di tabel users.
 * Bersifat idempoten: hanya menambahkan akun yang belum terdaftar di database.
 */
export async function ensureDemoUsers(): Promise<void> {
  const supabase = getSupabase();
  const demoEmails = mockUsers.map((user) => user.email.toLowerCase());

  const { data: existingRows, error: selectError } = await supabase
    .from("users")
    .select("email")
    .in("email", demoEmails);

  if (selectError) {
    throw new Error(`Gagal memeriksa akun demo: ${selectError.message}`);
  }

  const existingSet = new Set(
    (existingRows ?? []).map((row) => String(row.email).toLowerCase())
  );

  const missingUsers = mockUsers.filter(
    (user) => !existingSet.has(user.email.toLowerCase())
  );

  if (missingUsers.length === 0) {
    return;
  }

  const rowsToInsert = await Promise.all(
    missingUsers.map(async (user) => ({
      nama: user.nama,
      email: user.email.toLowerCase(),
      role: user.role,
      perusahaan: user.perusahaan ?? null,
      password_hash: await bcrypt.hash(user.password, 10),
    }))
  );

  const { error: insertError } = await supabase
    .from("users")
    .upsert(rowsToInsert, { onConflict: "email", ignoreDuplicates: true });

  if (insertError) {
    throw new Error(`Gagal membuat seed akun demo: ${insertError.message}`);
  }
}
