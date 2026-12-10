import { MockNotFound, mockApi } from "./mock";

/** Django API base URL. When unset, the site runs on built-in demo data (see mock.ts). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const DEMO_MODE = !API_URL;

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  product_count: number;
};

export type Brand = { id: number; name: string; slug: string };

export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  oem_number: string;
  category: string;
  category_name: string;
  brand: string | null;
  price: string;
  old_price: string | null;
  stock: number;
  in_stock: boolean;
  image: string | null;
  compatible_models: string;
};

export type ProductDetail = Product & {
  description: string;
  images: { id: number; image: string }[];
};

export type Paginated<T> = {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
};

export type OrderItem = {
  product_slug: string | null;
  product_name: string;
  sku: string;
  unit_price: string;
  quantity: number;
  line_total: string;
};

export type Order = {
  number: string;
  token: string;
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  payment_method: "qpay" | "bank_transfer";
  payment_method_display: string;
  status: string;
  status_display: string;
  payment_status: "pending" | "paid" | "refunded";
  payment_status_display: string;
  subtotal: string;
  delivery_fee: string;
  total: string;
  items: OrderItem[];
  qpay_qr_text: string;
  qpay_qr_image: string;
  qpay_urls: { name: string; description?: string; logo: string; link: string }[];
  bank?: { bank: string; account_number: string; account_name: string; reference: string };
  created_at: string;
};

export type PaymentInfo = {
  methods: { code: "qpay" | "bank_transfer"; label: string }[];
  qpay_configured: boolean;
  bank: { bank: string; account_number: string; account_name: string };
};

export class ApiError extends Error {
  constructor(public status: number, public data: unknown) {
    super(`API ${status}`);
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (DEMO_MODE) {
    try {
      return mockApi(path, init) as T;
    } catch (e) {
      if (e instanceof MockNotFound) throw new ApiError(404, { detail: "Not found" });
      throw e;
    }
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data as T;
}

/** Fetch that returns null on 404 (for server pages that call notFound()). */
export async function apiOrNull<T>(path: string): Promise<T | null> {
  try {
    return await api<T>(path);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function formatPrice(value: string | number) {
  // Manual grouping so server and browser render identical text (no ICU differences).
  const n = Math.round(Number(value));
  return `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}₮`;
}

/** Turn a DRF validation error into readable lines. */
export function errorMessages(data: unknown): string[] {
  if (!data || typeof data !== "object") return ["Алдаа гарлаа. Дахин оролдоно уу."];
  const out: string[] = [];
  for (const value of Object.values(data as Record<string, unknown>)) {
    if (Array.isArray(value)) out.push(...value.map((v) => (typeof v === "string" ? v : JSON.stringify(v))));
    else if (typeof value === "string") out.push(value);
  }
  return out.length ? out : ["Алдаа гарлаа. Дахин оролдоно уу."];
}
