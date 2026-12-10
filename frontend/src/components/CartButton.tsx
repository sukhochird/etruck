"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export default function CartButton() {
  const { count } = useCart();
  return (
    <Link href="/cart" className="relative flex items-center gap-2 rounded-md px-3 py-2 hover:bg-white/10">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6" />
        <circle cx="9" cy="20" r="1.5" />
        <circle cx="18" cy="20" r="1.5" />
      </svg>
      <span className="hidden sm:inline">Сагс</span>
      {count > 0 && (
        <span className="absolute -top-1 left-6 rounded-full bg-safety px-1.5 text-xs font-bold text-ink">{count}</span>
      )}
    </Link>
  );
}
