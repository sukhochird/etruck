/** Product list filters, kept in the /products URL query string. */
export const FILTER_KEYS = ["q", "category", "brand", "min_price", "max_price", "in_stock", "ordering"] as const;
export type Filters = Partial<Record<(typeof FILTER_KEYS)[number], string>>;

export function readFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const out: Filters = {};
  for (const k of FILTER_KEYS) {
    const v = sp[k];
    if (typeof v === "string" && v.trim()) out[k] = v.trim();
  }
  return out;
}

/** /products URL with the given filters; `patch` overrides (undefined removes a key). Page resets to 1. */
export function productsHref(filters: Filters, patch: Filters = {}) {
  const merged: Filters = { ...filters, ...patch };
  const qs = new URLSearchParams();
  for (const k of FILTER_KEYS) if (merged[k]) qs.set(k, merged[k]!);
  const s = qs.toString();
  return s ? `/products?${s}` : "/products";
}

/** Filters -> Django API query params. */
export function apiQuery(filters: Filters, page: number) {
  const qs = new URLSearchParams({ page: String(page), ordering: filters.ordering ?? "-created_at" });
  if (filters.q) qs.set("search", filters.q);
  for (const k of ["category", "brand", "min_price", "max_price", "in_stock"] as const) {
    if (filters[k]) qs.set(k, filters[k]!);
  }
  return qs.toString();
}
