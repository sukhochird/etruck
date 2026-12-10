import type { Metadata } from "next";
import Pagination from "@/components/Pagination";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import { api, type Paginated, type Product } from "@/lib/api";

export const metadata: Metadata = { title: "Хайлт" };

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = Number(sp.page ?? 1) || 1;
  const ordering = typeof sp.ordering === "string" ? sp.ordering : "-created_at";
  const qs = new URLSearchParams({ page: String(page), ordering, ...(q ? { search: q } : {}) });
  const products = await api<Paginated<Product>>(`/products/?${qs}`).catch(
    () => ({ count: 0, results: [] }) as unknown as Paginated<Product>,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold uppercase">{q ? `“${q}” хайлтын үр дүн` : "Бүх бараа"}</h1>
          <p className="text-sm text-gray-500">{products.count} бараа олдлоо</p>
        </div>
        <SortSelect action="/search" value={ordering} hidden={q ? { q } : {}} />
      </div>
      <ProductGrid products={products.results} />
      <Pagination page={page} count={products.count} basePath="/search" params={{ ordering, ...(q ? { q } : {}) }} />
    </div>
  );
}
