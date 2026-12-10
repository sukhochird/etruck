import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import Pagination from "@/components/Pagination";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import { CATEGORY_PHOTOS } from "@/lib/photos";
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
  const photo = category.image ?? CATEGORY_PHOTOS[slug];
  const qs = new URLSearchParams({ category: slug, page: String(page), ordering });
  const products = await api<Paginated<Product>>(`/products/?${qs}`).catch(
    () => ({ count: 0, results: [] }) as unknown as Paginated<Product>,
  );

  return (
    <div>
      <div className="relative isolate overflow-hidden bg-steel text-white">
        {photo && <Image src={photo} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h1 className="font-display text-4xl font-semibold uppercase">{category.name}</h1>
          <p className="mt-1 text-white/70">{products.count} бараа</p>
        </div>
      </div>
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex justify-end">
        <SortSelect action={`/category/${slug}`} value={ordering} />
      </div>
      <ProductGrid products={products.results} />
      <Pagination page={page} count={products.count} basePath={`/category/${slug}`} params={{ ordering }} />
    </div>
    </div>
  );
}
