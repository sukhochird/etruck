import { ArrowRight, CircleAlert, CircleCheck, CircleX, CreditCard, Phone, Truck, Wrench, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import ProductGallery from "@/components/ProductGallery";
import ProductGrid from "@/components/ProductGrid";
import PurchasePanel from "@/components/PurchasePanel";
import { api, apiOrNull, formatPrice, type Paginated, type Product, type ProductDetail } from "@/lib/api";
import { SITE } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await apiOrNull<ProductDetail>(`/products/${slug}/`);
  return { title: p?.name ?? "Бараа", description: p?.description };
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <span className="flex items-center gap-1.5 rounded-full bg-gray-200 px-3 py-1 text-sm font-medium text-gray-700"><CircleX className="h-4 w-4" /> Дууссан</span>;
  if (stock <= 5)
    return <span className="flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800"><CircleAlert className="h-4 w-4" /> Цөөн үлдсэн: {stock} ширхэг</span>;
  return <span className="flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800"><CircleCheck className="h-4 w-4" /> Бэлэн байгаа</span>;
}

const PERKS: [LucideIcon, string, string][] = [
  [Truck, "Хүргэлт", "Улаанбаатар болон орон нутаг руу хүргэнэ"],
  [CreditCard, "Төлбөр", "QPay эсвэл дансаар шилжүүлэх"],
  [Wrench, "Тохирлыг шалгана", "OEM дугаар эсвэл арлын дугаараар тохирохыг шалгаж өгнө"],
];

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await apiOrNull<ProductDetail>(`/products/${slug}/`);
  if (!product) notFound();

  const related = await api<Paginated<Product>>(`/products/?category=${product.category}`)
    .then((r) => r.results.filter((p) => p.slug !== product.slug).slice(0, 4))
    .catch(() => [] as Product[]);

  const images = [product.image, ...product.images.map((i) => i.image)].filter(Boolean) as string[];
  const price = Number(product.price);
  const oldPrice = product.old_price ? Number(product.old_price) : null;
  const discount = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;
  const models = product.compatible_models.split(",").map((m) => m.trim()).filter(Boolean);

  const specs: [string, string][] = [
    ["Ангилал", product.category_name],
    ["Брэнд / үйлдвэрлэгч", product.brand ?? ""],
    ["Барааны код", product.sku],
    ["OEM / каталогийн дугаар", product.oem_number],
    ["Тохирох загвар", product.compatible_models],
    ["Үлдэгдэл", product.in_stock ? `${product.stock} ширхэг` : "Дууссан"],
  ];

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav className="mb-5 flex flex-wrap gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-ink hover:underline">Нүүр</Link> /
          <Link href="/products" className="hover:text-ink hover:underline">Бараа</Link> /
          <Link href={`/products?category=${product.category}`} className="hover:text-ink hover:underline">{product.category_name}</Link> /
          <span className="truncate text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ProductGallery images={images} alt={product.name} badge={discount ? `-${discount}%` : undefined} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <Link
                  href={`/products?brand=${product.brand.toLowerCase().replace(/\s+/g, "-")}`}
                  className="rounded bg-ink px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white hover:bg-steel"
                >
                  {product.brand}
                </Link>
              )}
              <Link href={`/products?category=${product.category}`} className="text-sm text-gray-500 hover:underline">
                {product.category_name}
              </Link>
            </div>

            <h1 className="mt-2 font-display text-3xl font-semibold leading-tight md:text-4xl">{product.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">Код: <CopyButton value={product.sku} label="Код" /></span>
              {product.oem_number && (
                <span className="flex items-center gap-1.5">OEM: <CopyButton value={product.oem_number} label="OEM дугаар" /></span>
              )}
            </div>

            <div className="mt-6 rounded-lg bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  {oldPrice && discount > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-gray-400 line-through">{formatPrice(oldPrice)}</span>
                      <span className="rounded bg-red-100 px-1.5 py-0.5 font-semibold text-red-700">
                        {formatPrice(oldPrice - price)} хэмнэлт
                      </span>
                    </div>
                  )}
                  <div className="font-display text-4xl font-bold">{formatPrice(price)}</div>
                </div>
                <StockBadge stock={product.stock} />
              </div>
              <div className="mt-5">
                <PurchasePanel product={product} />
              </div>
            </div>

            {models.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Тохирох машин / загвар</h2>
                <div className="flex flex-wrap gap-2">
                  {models.map((m) => (
                    <Link
                      key={m}
                      href={`/products?q=${encodeURIComponent(m)}`}
                      className="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm hover:border-safety hover:bg-safety/10"
                    >
                      {m}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <ul className="mt-6 grid gap-3 sm:grid-cols-3">
              {PERKS.map(([Icon, title, text]) => (
                <li key={title} className="rounded-lg border border-gray-200 bg-white p-3">
                  <Icon className="h-5 w-5 text-safety-dark" aria-hidden />
                  <div className="mt-1 text-sm font-semibold">{title}</div>
                  <div className="text-xs text-gray-500">{text}</div>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-sm text-gray-600">
              Тохирох эсэхэд эргэлзэж байна уу?{" "}
              <a href={SITE.phoneHref} className="inline-flex items-center gap-1 font-semibold text-safety-dark underline"><Phone className="h-4 w-4" /> {SITE.phoneDisplay} утсаар зөвлөгөө авах</a>
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold uppercase">Үзүүлэлт</h2>
            <dl className="overflow-hidden rounded-lg border border-gray-200 bg-white text-sm">
              {specs.filter(([, v]) => v).map(([k, v], i) => (
                <div key={k} className={`grid grid-cols-5 gap-3 px-4 py-2.5 ${i % 2 ? "bg-gray-50" : ""}`}>
                  <dt className="col-span-2 text-gray-500">{k}</dt>
                  <dd className="col-span-3 font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          {product.description && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold uppercase">Тайлбар</h2>
              <div className="whitespace-pre-line rounded-lg border border-gray-200 bg-white p-4 text-sm leading-relaxed text-gray-700">
                {product.description}
              </div>
            </section>
          )}
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <div className="mb-4 flex items-end justify-between">
              <h2 className="font-display text-xl font-semibold uppercase">Ижил ангиллын бараа</h2>
              <Link href={`/products?category=${product.category}`} className="flex items-center gap-1 text-sm text-safety-dark hover:underline">Бүгдийг харах <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </div>
  );
}
