"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartButton() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="relative flex items-center gap-2 rounded-md px-3 py-2 hover:bg-white/10">
      <ShoppingCart className="h-6 w-6" aria-hidden />
      <span className="hidden sm:inline">Сагс</span>
      {count > 0 && (
        <span className="absolute -top-1 left-6 rounded-full bg-safety px-1.5 text-xs font-bold text-ink">{count}</span>
      )}
    </Link>
  );
}
