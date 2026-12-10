import Link from "next/link";
import ProductGrid from "@/components/ProductGrid";
import { api, type Category, type Paginated, type Product } from "@/lib/api";

export default async function Home() {
  const [categories, featured, latest] = await Promise.all([
    api<Category[]>("/categories/").catch(() => [] as Category[]),
    api<Paginated<Product>>("/products/?featured=true&page_size=8").catch(() => null),
    api<Paginated<Product>>("/products/?ordering=-created_at").catch(() => null),
  ]);

  return (
    <div>
      <section className="bg-steel text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="font-display text-4xl font-bold uppercase leading-tight md:text-5xl">
              Ачааны машин, хүнд техникийн <span className="text-safety">сэлбэг</span>
            </h1>
            <p className="mt-4 max-w-lg text-white/70">
              Хово, Норд, Потон, экскаватор, бульдозер, грейдэр — бүх төрлийн сэлбэг, дугуй, аккумлятор, тос, шүүр нэг дор.
              OEM дугаараар хайгаад QPay эсвэл дансаар төлөөрэй.
            </p>
            <div className="mt-6 flex gap-3">
              <Link href="/search" className="rounded-md bg-safety px-5 py-3 font-semibold text-ink hover:bg-safety-dark">
                Бүх бараа
              </Link>
              <a href="#categories" className="rounded-md border border-white/30 px-5 py-3 hover:bg-white/10">
                Ангилал
              </a>
            </div>
          </div>
          <div className="hidden grid-cols-3 gap-3 md:grid">
            {["Хово", "Экскаватор", "Бульдозер", "Дугуй", "Тос", "Шүүр"].map((t) => (
              <div key={t} className="flex aspect-square items-center justify-center rounded-lg border border-white/10 bg-white/5 font-display text-lg uppercase tracking-wide text-white/80">
                {t}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="font-display text-2xl font-semibold uppercase">Ангилал</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="group rounded-lg border-l-4 border-safety bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="font-medium group-hover:text-safety-dark">{c.name}</div>
              <div className="mt-1 text-xs text-gray-500">{c.product_count} бараа</div>
            </Link>
          ))}
        </div>
      </section>

      {featured && featured.results.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12">
          <h2 className="mb-5 font-display text-2xl font-semibold uppercase">Онцлох бараа</h2>
          <ProductGrid products={featured.results.slice(0, 8)} />
        </section>
      )}

      {latest && latest.results.length > 0 && (
        <section className="mx-auto max-w-7xl px-4">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display text-2xl font-semibold uppercase">Шинэ бараа</h2>
            <Link href="/search" className="text-sm text-safety-dark hover:underline">Бүгдийг харах →</Link>
          </div>
          <ProductGrid products={latest.results.slice(0, 8)} />
        </section>
      )}
    </div>
  );
}
