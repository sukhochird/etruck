import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Pagination from "@/components/Pagination";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import { api, apiOrNull, type Category, type Paginated, type Product } from "@/lib/api";

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await apiOrNull<Category>(`/categories/${slug}/`);
  return { title: category?.name ?? "Ангилал" };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Number(sp.page ?? 1) || 1;
  const ordering = typeof sp.ordering === "string" ? sp.ordering : "-created_at";

  const category = await apiOrNull<Category>(`/categories/${slug}/`);
  if (!category) notFound();
  const qs = new URLSearchParams({ category: slug, page: String(page), ordering });
  const products = await api<Paginated<Product>>(`/products/?${qs}`).catch(
    () => ({ count: 0, results: [] }) as unknown as Paginated<Product>,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold uppercase">{category.name}</h1>
          <p className="text-sm text-gray-500">{products.count} бараа</p>
        </div>
        <SortSelect action={`/category/${slug}`} value={ordering} />
      </div>
      <ProductGrid products={products.results} />
      <Pagination page={page} count={products.count} basePath={`/category/${slug}`} params={{ ordering }} />
    </div>
  );
}
