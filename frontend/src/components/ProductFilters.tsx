import Link from "next/link";
import type { Brand, Category } from "@/lib/api";
import { productsHref, type Filters } from "@/lib/filters";
import FilterForm from "./FilterForm";

const input = "w-full rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-safety";

export default function ProductFilters({
  filters,
  categories,
  brands,
}: {
  filters: Filters;
  categories: Category[];
  brands: Brand[];
}) {
  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-gray-500">Ангилал</h3>
        <ul className="space-y-0.5 text-sm">
          <li>
            <Link
              href={productsHref(filters, { category: undefined })}
              className={`flex justify-between rounded px-2 py-1.5 ${!filters.category ? "bg-ink font-semibold text-white" : "hover:bg-gray-100"}`}
            >
              Бүх ангилал
            </Link>
          </li>
          {categories.map((c) => {
            const active = filters.category === c.slug;
            return (
              <li key={c.slug}>
                <Link
                  href={productsHref(filters, { category: active ? undefined : c.slug })}
                  className={`flex justify-between gap-2 rounded px-2 py-1.5 ${active ? "bg-ink font-semibold text-white" : "hover:bg-gray-100"}`}
                >
                  <span>{c.name}</span>
                  <span className={active ? "text-white/70" : "text-gray-400"}>{c.product_count}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <FilterForm action="/products" className="space-y-6">
        {/* keep filters that live outside this form */}
        {filters.q && <input type="hidden" name="q" value={filters.q} />}
        {filters.category && <input type="hidden" name="category" value={filters.category} />}
        {filters.ordering && <input type="hidden" name="ordering" value={filters.ordering} />}
          <section>
            <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-gray-500">Брэнд</h3>
            <select name="brand" defaultValue={filters.brand ?? ""} className={input} aria-label="Брэнд">
              <option value="">Бүх брэнд</option>
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>{b.name}</option>
              ))}
            </select>
          </section>

          <section>
            <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-gray-500">Үнэ (₮)</h3>
            <div className="flex items-center gap-2">
              <input name="min_price" type="number" min={0} step={1000} placeholder="Доод" defaultValue={filters.min_price} className={input} aria-label="Доод үнэ" />
              <span className="text-gray-400">–</span>
              <input name="max_price" type="number" min={0} step={1000} placeholder="Дээд" defaultValue={filters.max_price} className={input} aria-label="Дээд үнэ" />
            </div>
          </section>

          <section>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" name="in_stock" value="true" defaultChecked={filters.in_stock === "true"} className="h-4 w-4 accent-safety" />
              Зөвхөн бэлэн байгаа бараа
            </label>
          </section>

        <div className="flex gap-2">
          <button className="flex-1 rounded-md bg-safety py-2 text-sm font-semibold text-ink hover:bg-safety-dark">Шүүх</button>
          <Link href="/products" className="rounded-md border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100">Цэвэрлэх</Link>
        </div>
      </FilterForm>
    </div>
  );
}
