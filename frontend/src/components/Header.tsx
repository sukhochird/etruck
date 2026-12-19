import { Phone } from "lucide-react";
import Link from "next/link";
import { api, type Category } from "@/lib/api";
import CartButton from "./CartButton";
import SearchBox from "./SearchBox";
import { SITE } from "@/lib/site";

export default async function Header() {
  const categories = await api<Category[]>("/categories/").catch(() => [] as Category[]);
  return (
    <header className="bg-ink text-white">
      <div className="hazard-stripe h-1.5" />
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
        <Link href="/" className="flex flex-col leading-none">
          <span className="font-display text-3xl font-bold tracking-wide">
            E<span className="text-safety">TRUCK</span>
          </span>
          <span className="mt-1 hidden text-[11px] text-white/60 sm:block">{SITE.tagline}</span>
        </Link>
        <div className="flex-1">
          <SearchBox />
        </div>
        <a href={SITE.phoneHref} className="hidden items-center gap-2 text-sm text-white/80 hover:text-safety lg:flex">
          <Phone className="h-4 w-4 text-safety" aria-hidden />
          {SITE.phoneDisplay}
        </a>
        <CartButton />
      </div>
      <nav className="border-t border-white/10 bg-steel">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 text-sm">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className="whitespace-nowrap px-3 py-2.5 text-white/80 hover:bg-white/10 hover:text-safety"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
