import type { Product } from "@/lib/api";
import ProductCard from "./ProductCard";

export default function ProductGrid({ products, columns = "md:grid-cols-3 lg:grid-cols-4" }: { products: Product[]; columns?: string }) {
  if (!products.length) {
    return <p className="rounded-lg bg-white p-8 text-center text-gray-500">Бараа олдсонгүй.</p>;
  }
  return (
    <div className={`grid grid-cols-2 gap-4 ${columns}`}>
      {products.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}
