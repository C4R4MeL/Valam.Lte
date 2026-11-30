import type { StoredUser } from "@/types/auth";

// Data akun seed simulasi (tanpa backend; password disimpan apa adanya untuk demo).
export const mockUsers: StoredUser[] = [
  {
    id: "user-buyer-1",
    nama: "Budi Santoso",
    email: "buyer@valam.id",
    role: "buyer",
    perusahaan: "PT Aroma Nusantara",
    password: "valam123",
  },
  {
    id: "user-supplier-1",
    nama: "Ahmad Fauzi",
    email: "supplier@valam.id",
    role: "supplier",
    perusahaan: "Koperasi Nilam Aceh Barat",
    password: "valam123",
  },
];
