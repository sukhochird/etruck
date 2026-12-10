"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/lib/api";
import { useCart } from "@/lib/cart";

export default function AddToCartButton({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product.in_stock) {
    return <span className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-500">Дууссан</span>;
  }

  const onAdd = () => {
    add(product, compact ? 1 : qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const button = (
    <button
      onClick={onAdd}
      className="flex items-center gap-1.5 rounded-md bg-safety px-4 py-2 text-sm font-semibold text-ink transition hover:bg-safety-dark"
    >
      {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
      {added ? "Нэмэгдлээ" : compact ? "Сагслах" : "Сагсанд нэмэх"}
    </button>
  );

  if (compact) return button;
  return (
    <div className="flex items-center gap-3">
      <input
        type="number"
        min={1}
        max={product.stock}
        value={qty}
        onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
        className="w-20 rounded-md border border-gray-300 px-3 py-2"
        aria-label="Тоо ширхэг"
      />
      {button}
    </div>
  );
}
