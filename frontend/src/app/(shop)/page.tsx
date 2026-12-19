import { ArrowRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import CoverPhoto from "@/components/CoverPhoto";
import ProductGrid from "@/components/ProductGrid";
import { api, type Category, type Paginated, type Product } from "@/lib/api";
import { CATEGORY_PHOTOS, HERO_PHOTO } from "@/lib/photos";
import { SITE } from "@/lib/site";

const PERKS = [
  ["OEM дугаараар хайлт", "Каталогийн дугаар, загвараар яг тохирох сэлбэгээ олно"],
  ["QPay, дансаар төлөх", "Банкны аппаар QR уншуулаад шууд төлнө"],
  ["Хот, хөдөөд хүргэлт", "Улаанбаатар болон аймаг руу илгээнэ"],
];

export default async function Home() {
  const [categories, featured, latest] = await Promise.all([
    api<Category[]>("/categories/").catch(() => [] as Category[]),
    api<Paginated<Product>>("/products/?featured=true").catch(() => null),
    api<Paginated<Product>>("/products/?ordering=-created_at").catch(() => null),
  ]);

  return (
    <div>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <Image
          src={HERO_PHOTO}
          alt="Шороо ухаж буй шар экскаватор"
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/85 to-ink/30" />
        <div className="mx-auto max-w-7xl px-4 py-20 md:py-28">
          <p className="mb-3 inline-block rounded bg-safety px-2 py-1 text-xs font-bold uppercase tracking-wider text-ink">
            {SITE.tagline}
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-bold uppercase leading-tight md:text-6xl">
            Ачааны машин, хүнд техникийн <span className="text-safety">сэлбэг</span> нэг дор
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Хово, Норд, Потон, экскаватор, бульдозер, грейдэр. Сэлбэг, дугуй, аккумлятор, тос, шүүрийг OEM дугаараар хайгаад
            захиалаарай.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className="rounded-md bg-safety px-6 py-3 font-semibold text-ink hover:bg-safety-dark">
              Бүх бараа үзэх
            </Link>
            <a href="#categories" className="rounded-md border border-white/40 px-6 py-3 backdrop-blur hover:bg-white/10">
              Ангилал
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 bg-ink/70 backdrop-blur">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:grid-cols-3">
            {PERKS.map(([title, text]) => (
              <div key={title} className="border-l-2 border-safety pl-3">
                <div className="font-semibold">{title}</div>
                <div className="text-sm text-white/60">{text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl scroll-mt-4 px-4 py-12">
        <h2 className="font-display text-2xl font-semibold uppercase">Ангилал</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => {
            const photo = c.image ?? CATEGORY_PHOTOS[c.slug];
            return (
              <Link
                key={c.slug}
                href={`/products?category=${c.slug}`}
                className="group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-lg bg-steel p-3 text-white shadow-sm"
              >
                {photo && (
                  <CoverPhoto
                    src={photo}
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                    className="-z-10 object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                <div className="font-semibold leading-tight group-hover:text-safety">{c.name}</div>
                <div className="text-xs text-white/70">{c.product_count} бараа</div>
              </Link>
            );
          })}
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
            <Link href="/products" className="flex items-center gap-1 text-sm text-safety-dark hover:underline">Бүгдийг харах <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <ProductGrid products={latest.results.slice(0, 8)} />
        </section>
      )}
    </div>
  );
}
