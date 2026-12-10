import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/components/AddToCartButton";
import ProductImage from "@/components/ProductImage";
import { apiOrNull, formatPrice, type ProductDetail } from "@/lib/api";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await apiOrNull<ProductDetail>(`/products/${slug}/`);
  return { title: p?.name ?? "Бараа", description: p?.description };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await apiOrNull<ProductDetail>(`/products/${slug}/`);
  if (!product) notFound();

  const specs: [string, string][] = [
    ["Барааны код", product.sku],
    ["OEM дугаар", product.oem_number],
    ["Брэнд", product.brand ?? ""],
    ["Тохирох загвар", product.compatible_models],
    ["Үлдэгдэл", product.in_stock ? `${product.stock} ширхэг` : "Дууссан"],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-4 text-sm text-gray-500">
        <Link href="/" className="hover:underline">Нүүр</Link> /{" "}
        <Link href={`/products?category=${product.category}`} className="hover:underline">{product.category_name}</Link>
      </nav>
      <div className="grid gap-8 rounded-lg bg-white p-6 md:grid-cols-2">
        <div>
          <ProductImage src={product.image} alt={product.name} className="aspect-square w-full rounded-lg" sizes="(min-width: 768px) 50vw, 100vw" priority />
          {product.images.length > 0 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {product.images.map((img) => (
                <ProductImage key={img.id} src={img.image} alt={product.name} className="aspect-square w-full rounded border" sizes="120px" />
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-3xl font-semibold">{product.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold">{formatPrice(product.price)}</span>
            {product.old_price && <span className="text-lg text-gray-400 line-through">{formatPrice(product.old_price)}</span>}
          </div>
          <div className="mt-6">
            <AddToCartButton product={product} />
          </div>
          <dl className="mt-8 divide-y divide-gray-100 text-sm">
            {specs.filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 py-2">
                <dt className="text-gray-500">{k}</dt>
                <dd className="col-span-2 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {product.description && <p className="mt-6 whitespace-pre-line text-gray-700">{product.description}</p>}
        </div>
      </div>
    </div>
  );
}
