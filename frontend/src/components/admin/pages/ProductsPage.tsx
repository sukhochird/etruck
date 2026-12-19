"use client";

import { Loader2, Pencil, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDelete, PageHeader, Pager, Thumb, useDebounced } from "@/components/admin/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, errorText, type AdminCategory, type AdminProduct, type Paginated } from "@/lib/admin/api";
import { formatPrice } from "@/lib/api";

const PAGE_SIZE = 20;
const ALL = "all";

export default function ProductsPage() {
  const [data, setData] = useState<Paginated<AdminProduct> | null>(null);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [stock, setStock] = useState(ALL);
  const [active, setActive] = useState(ALL);
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  useEffect(() => {
    adminApi<AdminCategory[]>("/categories/").then(setCategories).catch(() => {});
  }, []);

  const load = useCallback(() => {
    adminApi<Paginated<AdminProduct>>("/products/", {
      query: {
        page,
        page_size: PAGE_SIZE,
        search: q,
        category: category === ALL ? "" : category,
        stock: stock === ALL ? "" : stock,
        is_active: active === ALL ? "" : active,
        ordering: "-created_at",
      },
    })
      .then(setData)
      .catch((e) => toast.error(errorText(e)));
  }, [page, q, category, stock, active]);
  useEffect(load, [load]);

  async function toggle(p: AdminProduct, field: "is_active" | "is_featured") {
    try {
      const updated = await adminApi<AdminProduct>(`/products/${p.id}/`, { method: "PATCH", body: { [field]: !p[field] } });
      setData((d) => d && { ...d, results: d.results.map((x) => (x.id === p.id ? updated : x)) });
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  async function remove(p: AdminProduct) {
    try {
      await adminApi(`/products/${p.id}/`, { method: "DELETE" });
      toast.success("Бараа устгагдлаа");
      load();
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  const filter = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Бараа"
        description="Сэлбэг, барааны жагсаалт"
        actions={
          <Button asChild>
            <Link href="/admin/products/new">
              <Plus /> Бараа нэмэх
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Нэр, код, OEM дугаараар хайх..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8"
            />
          </div>
          <Select value={category} onValueChange={filter(setCategory)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Ангилал" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх ангилал</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={stock} onValueChange={filter(setStock)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх үлдэгдэл</SelectItem>
              <SelectItem value="in">Бэлэн байгаа</SelectItem>
              <SelectItem value="low">Бага (1-3)</SelectItem>
              <SelectItem value="out">Дууссан</SelectItem>
            </SelectContent>
          </Select>
          <Select value={active} onValueChange={filter(setActive)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх төлөв</SelectItem>
              <SelectItem value="true">Идэвхтэй</SelectItem>
              <SelectItem value="false">Нуусан</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Бараа</TableHead>
              <TableHead className="hidden lg:table-cell">Ангилал</TableHead>
              <TableHead className="text-right">Үнэ</TableHead>
              <TableHead className="text-right">Үлдэгдэл</TableHead>
              <TableHead className="hidden md:table-cell">Идэвхтэй</TableHead>
              <TableHead className="hidden md:table-cell">Онцлох</TableHead>
              <TableHead className="w-24 pr-4" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {data === null && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            )}
            {data?.results.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="pl-4">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3">
                    <Thumb src={p.image} alt={p.name} />
                    <div className="min-w-0">
                      <div className="max-w-xs truncate font-medium hover:underline">{p.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.sku}
                        {p.oem_number && ` · OEM ${p.oem_number}`}
                      </div>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="hidden text-muted-foreground lg:table-cell">{p.category_name}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPrice(p.price)}
                  {p.old_price && <div className="text-xs text-muted-foreground line-through">{formatPrice(p.old_price)}</div>}
                </TableCell>
                <TableCell className="text-right">
                  {p.stock === 0 ? (
                    <Badge variant="destructive">Дууссан</Badge>
                  ) : (
                    <span className={p.stock <= 3 ? "font-semibold text-amber-600" : "tabular-nums"}>{p.stock}</span>
                  )}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Switch checked={p.is_active} onCheckedChange={() => toggle(p, "is_active")} aria-label="Идэвхтэй" />
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <Switch checked={p.is_featured} onCheckedChange={() => toggle(p, "is_featured")} aria-label="Онцлох" />
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex justify-end">
                    <Button variant="ghost" size="icon" asChild aria-label="Засах">
                      <Link href={`/admin/products/${p.id}`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <ConfirmDelete title={`"${p.name}" барааг устгах уу?`} onConfirm={() => remove(p)} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data && data.results.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Бараа олдсонгүй.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {data && <Pager page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
      </Card>
    </>
  );
}
