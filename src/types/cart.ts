export type CartItem = {
  productId: string;
  qty: number;
};

export type CartActionResult =
  | { ok: true; message?: string }
  | { ok: false; error: string };
