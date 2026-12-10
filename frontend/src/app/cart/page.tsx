"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { formatPrice } from "@/lib/api";
import { useCart } from "@/lib/cart";

export default function CartPage() {
  const { items, total, ready, setQuantity, remove } = useCart();

  if (!ready) return null;
  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-semibold uppercase">Сагс хоосон байна</h1>
        <Link href="/products" className="mt-6 inline-block rounded-md bg-safety px-5 py-2.5 font-semibold">Бараа үзэх</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 font-display text-3xl font-semibold uppercase">Сагс</h1>
      <div className="grid gap-6 md:grid-cols-3">
        <ul className="divide-y rounded-lg bg-white md:col-span-2">
          {items.map((i) => (
            <li key={i.slug} className="flex gap-4 p-4">
              <ProductImage src={i.image} alt={i.name} className="h-20 w-20 shrink-0 rounded" sizes="80px" />
              <div className="flex-1">
                <Link href={`/products/${i.slug}`} className="font-medium hover:text-safety-dark">{i.name}</Link>
                <div className="text-xs text-gray-500">Код: {i.sku}</div>
                <div className="mt-2 flex items-center gap-3">
                  <input
                    type="number" min={1} max={i.stock} value={i.quantity}
                    onChange={(e) => setQuantity(i.slug, Number(e.target.value) || 1)}
                    className="w-20 rounded-md border border-gray-300 px-2 py-1"
                    aria-label="Тоо ширхэг"
                  />
                  <button onClick={() => remove(i.slug)} className="text-sm text-red-600 hover:underline">Устгах</button>
                </div>
              </div>
              <div className="text-right font-semibold">{formatPrice(i.price * i.quantity)}</div>
            </li>
          ))}
        </ul>
        <div className="h-fit rounded-lg bg-white p-5">
          <div className="flex justify-between text-lg">
            <span>Нийт</span>
            <span className="font-display font-bold">{formatPrice(total)}</span>
          </div>
          <p className="mt-1 text-xs text-gray-500">Хүргэлтийн нөхцөлийг захиалгын дараа утсаар тохирно.</p>
          <Link href="/checkout" className="mt-4 block rounded-md bg-safety py-3 text-center font-semibold hover:bg-safety-dark">
            Захиалах
          </Link>
        </div>
      </div>
    </div>
  );
}
