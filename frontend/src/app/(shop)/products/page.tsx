import { SlidersHorizontal, X } from "lucide-react";
import type { Metadata } from "next";
import CoverPhoto from "@/components/CoverPhoto";
import Link from "next/link";
import Pagination from "@/components/Pagination";
import ProductFilters from "@/components/ProductFilters";
import ProductGrid from "@/components/ProductGrid";
import SortSelect from "@/components/SortSelect";
import { api, formatPrice, type Brand, type Category, type Paginated, type Product } from "@/lib/api";
import { apiQuery, productsHref, readFilters, type Filters } from "@/lib/filters";
import { CATEGORY_PHOTOS } from "@/lib/photos";

export async function generateMetadata({ searchParams }: PageProps<"/products">): Promise<Metadata> {
  const f = readFilters(await searchParams);
  if (f.category) {
    const cats = await api<Category[]>("/categories/").catch(() => [] as Category[]);
    const c = cats.find((x) => x.slug === f.category);
    if (c) return { title: c.name };
  }
  return { title: f.q ? `“${f.q}” хайлт` : "Бүх бараа" };
}

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const sp = await searchParams;
  const filters = readFilters(sp);
  const page = Number(sp.page ?? 1) || 1;

  const [categories, brands, products] = await Promise.all([
    api<Category[]>("/categories/").catch(() => [] as Category[]),
    api<Brand[]>("/brands/").catch(() => [] as Brand[]),
    api<Paginated<Product>>(`/products/?${apiQuery(filters, page)}`).catch(
      () => ({ count: 0, next: null, previous: null, results: [] }) as Paginated<Product>,
    ),
  ]);

  const category = categories.find((c) => c.slug === filters.category);
  const brand = brands.find((b) => b.slug === filters.brand);
  const photo = category ? (category.image ?? CATEGORY_PHOTOS[category.slug]) : null;
  const title = category?.name ?? (filters.q ? `“${filters.q}” хайлтын үр дүн` : "Бүх бараа");

  const chips: { label: string; remove: Filters }[] = [];
  if (filters.q) chips.push({ label: `Хайлт: ${filters.q}`, remove: { q: undefined } });
  if (category) chips.push({ label: category.name, remove: { category: undefined } });
  if (brand) chips.push({ label: brand.name, remove: { brand: undefined } });
  if (filters.min_price) chips.push({ label: `${formatPrice(filters.min_price)}-с дээш`, remove: { min_price: undefined } });
  if (filters.max_price) chips.push({ label: `${formatPrice(filters.max_price)} хүртэл`, remove: { max_price: undefined } });
  if (filters.in_stock === "true") chips.push({ label: "Бэлэн байгаа", remove: { in_stock: undefined } });

  const sortHidden = Object.fromEntries(Object.entries(filters).filter(([k, v]) => k !== "ordering" && v)) as Record<string, string>;

  return (
    <div>
      <div className="relative isolate overflow-hidden bg-steel text-white">
        {photo && <CoverPhoto src={photo} priority sizes="100vw" className="-z-10 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/95 via-ink/80 to-ink/40" />
        <div className="mx-auto max-w-7xl px-4 py-10">
          <nav className="mb-2 text-sm text-white/60">
            <Link href="/" className="hover:text-white">Нүүр</Link> / <Link href="/products" className="hover:text-white">Бараа</Link>
            {category && <> / <span className="text-white">{category.name}</span></>}
          </nav>
          <h1 className="font-display text-4xl font-semibold uppercase">{title}</h1>
          <p className="mt-1 text-white/70">{products.count} бараа</p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-4 rounded-lg bg-white p-4 shadow-sm">
            <ProductFilters filters={filters} categories={categories} brands={brands} />
          </div>
        </aside>

        <div>
          {/* Mobile filters */}
          <details className="mb-4 rounded-lg bg-white shadow-sm lg:hidden">
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 font-semibold"><SlidersHorizontal className="h-4 w-4" /> Шүүлтүүр {chips.length > 0 && `(${chips.length})`}</summary>
            <div className="border-t p-4">
              <ProductFilters filters={filters} categories={categories} brands={brands} />
            </div>
          </details>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <Link
                  key={c.label}
                  href={productsHref(filters, c.remove)}
                  className="flex items-center gap-1.5 rounded-full bg-safety/20 px-3 py-1 text-sm hover:bg-safety/40"
                >
                  {c.label} <X className="h-3.5 w-3.5" aria-label="Арилгах" />
                </Link>
              ))}
            </div>
            <SortSelect action="/products" value={filters.ordering ?? "-created_at"} hidden={sortHidden} />
          </div>

          <ProductGrid products={products.results} columns="md:grid-cols-3 xl:grid-cols-4" />
          <Pagination
            page={page}
            count={products.count}
            basePath="/products"
            params={Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) as Record<string, string>}
          />
        </div>
      </div>
    </div>
  );
}
