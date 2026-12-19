"use client";

import { API_URL } from "@/lib/api";

const TOKEN_KEY = "etruck-admin-token";

export type AdminUser = { id: number; username: string; name: string };

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  sort_order: number;
  is_active: boolean;
  product_count: number;
};

export type AdminBrand = { id: number; name: string; slug: string; product_count: number };

export type AdminProductImage = { id: number; image: string; sort_order: number };

export type AdminProduct = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  oem_number: string;
  category: number;
  category_name: string;
  brand: number | null;
  brand_name: string | null;
  compatible_models: string;
  description: string;
  price: string;
  old_price: string | null;
  stock: number;
  image: string | null;
  images: AdminProductImage[];
  is_active: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderStatus = "new" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "refunded";
export type PaymentMethod = "qpay" | "bank_transfer";

export type AdminOrderItem = {
  id: number;
  product: number | null;
  product_slug: string | null;
  product_image: string | null;
  product_name: string;
  sku: string;
  unit_price: string;
  quantity: number;
  line_total: string;
};

export type AdminOrder = {
  id: number;
  number: string;
  token: string;
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  payment_method: PaymentMethod;
  payment_method_display: string;
  status: OrderStatus;
  status_display: string;
  payment_status: PaymentStatus;
  payment_status_display: string;
  paid_at: string | null;
  subtotal: string;
  delivery_fee: string;
  total: string;
  items: AdminOrderItem[];
  item_count: number;
  qpay_invoice_id: string;
  created_at: string;
  updated_at: string;
};

export type Paginated<T> = { count: number; next: string | null; previous: string | null; results: T[] };

export type Stats = {
  orders_total: number;
  orders_new: number;
  orders_today: number;
  orders_unpaid: number;
  revenue_30d: string | number;
  revenue_total: string | number;
  products_total: number;
  products_active: number;
  products_out_of_stock: number;
  categories_total: number;
  low_stock: AdminProduct[];
  recent_orders: AdminOrder[];
};

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "new", label: "Шинэ" },
  { value: "confirmed", label: "Баталгаажсан" },
  { value: "shipped", label: "Хүргэлтэнд гарсан" },
  { value: "delivered", label: "Хүргэгдсэн" },
  { value: "cancelled", label: "Цуцлагдсан" },
];

export const PAYMENT_STATUSES: { value: PaymentStatus; label: string }[] = [
  { value: "pending", label: "Төлөгдөөгүй" },
  { value: "paid", label: "Төлөгдсөн" },
  { value: "refunded", label: "Буцаагдсан" },
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: "bank_transfer", label: "Дансаар шилжүүлэх" },
  { value: "qpay", label: "QPay" },
];

export class AdminApiError extends Error {
  constructor(public status: number, public data: unknown) {
    super(`API ${status}`);
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

type Query = Record<string, string | number | boolean | null | undefined>;

export function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Call the Django admin API (/api/admin/...). Body may be a plain object (JSON) or FormData (uploads). */
export async function adminApi<T>(
  path: string,
  init: { method?: string; body?: unknown; query?: Query; auth?: boolean } = {},
): Promise<T> {
  if (!API_URL) throw new AdminApiError(0, { detail: "Backend API тохируулаагүй байна (NEXT_PUBLIC_API_URL)." });
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token && init.auth !== false) headers.Authorization = `Token ${token}`;
  let body: BodyInit | undefined;
  if (init.body instanceof FormData) body = init.body;
  else if (init.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(init.body);
  }
  let res: Response;
  try {
    res = await fetch(`${API_URL}/admin${withQuery(path, init.query)}`, {
      method: init.method ?? (body ? "POST" : "GET"),
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    throw new AdminApiError(0, { detail: "Сервертэй холбогдож чадсангүй." });
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (res.status === 401) {
    setToken(null);
    window.dispatchEvent(new Event("etruck-admin-logout"));
  }
  if (!res.ok) throw new AdminApiError(res.status, data);
  return data as T;
}

/** Readable error lines from a DRF error body. */
export function errorText(e: unknown): string {
  if (!(e instanceof AdminApiError)) return "Алдаа гарлаа. Дахин оролдоно уу.";
  const data = e.data;
  if (!data || typeof data !== "object") return `Алдаа гарлаа (${e.status}).`;
  const lines: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") lines.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(data);
  return lines.join(" ") || `Алдаа гарлаа (${e.status}).`;
}

/** Field errors from a DRF 400 response, keyed by field name. */
export function fieldErrors(e: unknown): Record<string, string> {
  if (!(e instanceof AdminApiError) || e.status !== 400 || !e.data || typeof e.data !== "object") return {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(e.data as Record<string, unknown>)) {
    out[k] = Array.isArray(v) ? v.map(String).join(" ") : String(v);
  }
  return out;
}

export function formatDate(value: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
