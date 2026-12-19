"use client";

import { Check, Minus, Phone, Plus, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice, type Product } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { SITE } from "@/lib/site";

function Stepper({ value, max, onChange }: { value: number; max: number; onChange: (v: number) => void }) {
  const set = (v: number) => onChange(Math.max(1, Math.min(max, v || 1)));
  return (
    <div className="flex h-12 items-center rounded-md border border-gray-300 bg-white">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= 1} className="h-full w-11 disabled:text-gray-300" aria-label="Хасах"><Minus className="mx-auto h-4 w-4" /></button>
      <input
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="h-full w-12 border-x border-gray-200 text-center font-semibold [appearance:textfield] focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
        aria-label="Тоо ширхэг"
      />
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} className="h-full w-11 disabled:text-gray-300" aria-label="Нэмэх"><Plus className="mx-auto h-4 w-4" /></button>
    </div>
  );
}

export default function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const { add, items } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = items.find((i) => i.slug === product.slug)?.quantity ?? 0;

  if (!product.in_stock) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className="font-semibold">Одоогоор дууссан байна</p>
        <p className="mt-1 text-sm text-gray-600">Ирэх хугацааг утсаар лавлана уу.</p>
        <a href={SITE.phoneHref} className="mt-3 inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 text-sm font-semibold text-white"><Phone className="h-4 w-4" /> Утсаар асуух: {SITE.phoneDisplay}</a>
      </div>
    );
  }

  const addToCart = () => {
    add(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };
  const buyNow = () => {
    add(product, qty);
    router.push("/checkout");
  };

  return (
    <>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          <Stepper value={qty} max={product.stock} onChange={setQty} />
          <button onClick={addToCart} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-safety px-6 font-semibold text-ink transition hover:bg-safety-dark">
            {added ? <><Check className="h-5 w-5" /> Сагсанд нэмэгдлээ</> : <><ShoppingCart className="h-5 w-5" /> Сагсанд нэмэх</>}
          </button>
        </div>
        <button onClick={buyNow} className="h-12 w-full rounded-md bg-ink font-semibold text-white transition hover:bg-steel">
          Шууд захиалах · {formatPrice(Number(product.price) * qty)}
        </button>
        {inCart > 0 && (
          <p className="text-sm text-gray-600">
            Таны сагсанд {inCart} ширхэг байна.{" "}
            <Link href="/cart" className="font-medium text-safety-dark underline">Сагс харах</Link>
          </p>
        )}
      </div>

      {/* Mobile sticky bar */}
      <div className="sticky-buy fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-gray-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs text-gray-500">{product.name}</div>
          <div className="font-display text-lg font-bold">{formatPrice(product.price)}</div>
        </div>
        <button onClick={addToCart} className="flex items-center gap-2 rounded-md bg-safety px-5 py-3 font-semibold text-ink">
          {added ? <Check className="h-5 w-5" /> : <ShoppingCart className="h-5 w-5" />}
          {added ? "Нэмэгдлээ" : "Сагслах"}
        </button>
      </div>
    </>
  );
}
