import Link from "next/link";
import { formatPrice, type Product } from "@/lib/api";
import AddToCartButton from "./AddToCartButton";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }: { product: Product }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:border-safety hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="relative">
        <ProductImage src={product.image} alt={product.name} className="aspect-square w-full" />
        {product.old_price && (
          <span className="absolute left-2 top-2 rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">Хямдрал</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="text-xs text-gray-500">{product.category_name}{product.brand ? ` · ${product.brand}` : ""}</div>
        <Link href={`/products/${product.slug}`} className="line-clamp-2 font-medium hover:text-safety-dark">
          {product.name}
        </Link>
        <div className="text-xs text-gray-500">Код: {product.sku}{product.oem_number ? ` · OEM: ${product.oem_number}` : ""}</div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            {product.old_price && <div className="text-xs text-gray-400 line-through">{formatPrice(product.old_price)}</div>}
            <div className="font-display text-xl font-semibold">{formatPrice(product.price)}</div>
          </div>
          <AddToCartButton product={product} compact />
        </div>
      </div>
    </div>
  );
}
