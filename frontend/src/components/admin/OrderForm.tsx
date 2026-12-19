"use client";

import { ArrowLeft, Loader2, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  adminApi,
  errorText,
  fieldErrors,
  formatDate,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type AdminOrder,
  type AdminProduct,
  type OrderStatus,
  type Paginated,
  type PaymentMethod,
  type PaymentStatus,
} from "@/lib/admin/api";
import { formatPrice } from "@/lib/api";
import { ConfirmDelete, OrderStatusBadge, PageHeader, PaymentStatusBadge, Thumb, useDebounced } from "./common";

type Line = {
  key: string;
  product: number | null;
  name: string;
  sku: string;
  image: string | null;
  unit_price: string;
  quantity: string;
  stock?: number;
};

type FormState = {
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  payment_method: PaymentMethod;
  status: OrderStatus;
  payment_status: PaymentStatus;
  delivery_fee: string;
};

function initial(o: AdminOrder | null): FormState {
  return {
    customer_name: o?.customer_name ?? "",
    phone: o?.phone ?? "",
    email: o?.email ?? "",
    city: o?.city ?? "Улаанбаатар",
    address: o?.address ?? "",
    note: o?.note ?? "",
    payment_method: o?.payment_method ?? "bank_transfer",
    status: o?.status ?? "new",
    payment_status: o?.payment_status ?? "pending",
    delivery_fee: o ? String(Math.round(Number(o.delivery_fee))) : "0",
  };
}

function linesFrom(o: AdminOrder | null): Line[] {
  return (o?.items ?? []).map((i) => ({
    key: `i${i.id}`,
    product: i.product,
    name: i.product_name,
    sku: i.sku,
    image: i.product_image,
    unit_price: String(Math.round(Number(i.unit_price))),
    quantity: String(i.quantity),
  }));
}

export default function OrderForm({ order }: { order: AdminOrder | null }) {
  const router = useRouter();
  const [current, setCurrent] = useState(order);
  const [form, setForm] = useState<FormState>(() => initial(order));
  const [lines, setLines] = useState<Line[]>(() => linesFrom(order));
  const [linesDirty, setLinesDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setForm((f) => ({ ...f, [k]: v }));

  const subtotal = useMemo(() => lines.reduce((s, l) => s + Number(l.unit_price || 0) * Number(l.quantity || 0), 0), [lines]);
  const total = subtotal + Number(form.delivery_fee || 0);
  const orphan = lines.some((l) => l.product === null);

  function updateLines(fn: (l: Line[]) => Line[]) {
    setLines(fn);
    setLinesDirty(true);
  }

  function addProduct(p: AdminProduct) {
    updateLines((ls) => {
      const found = ls.find((l) => l.product === p.id);
      if (found) return ls.map((l) => (l === found ? { ...l, quantity: String(Number(l.quantity) + 1) } : l));
      return [
        ...ls,
        {
          key: `p${p.id}-${Date.now()}`,
          product: p.id,
          name: p.name,
          sku: p.sku,
          image: p.image,
          unit_price: String(Math.round(Number(p.price))),
          quantity: "1",
          stock: p.stock,
        },
      ];
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!current && lines.length === 0) {
      toast.error("Дор хаяж нэг бараа нэмнэ үү.");
      return;
    }
    if (linesDirty && orphan) {
      toast.error("Каталогоос устгагдсан бараатай мөрийг хасаж байж барааны жагсаалтыг өөрчилнө.");
      return;
    }
    setBusy(true);
    setErrors({});
    const body: Record<string, unknown> = { ...form, delivery_fee: Number(form.delivery_fee || 0) };
    if (!current || linesDirty) {
      body.item_inputs = lines.map((l) => ({ product: l.product, quantity: Number(l.quantity), unit_price: Number(l.unit_price) }));
    }
    try {
      const saved = await adminApi<AdminOrder>(current ? `/orders/${current.id}/` : "/orders/", {
        method: current ? "PATCH" : "POST",
        body,
      });
      toast.success(current ? "Захиалга хадгалагдлаа" : `${saved.number} захиалга үүслээ`);
      if (current) {
        setCurrent(saved);
        setForm(initial(saved));
        setLines(linesFrom(saved));
        setLinesDirty(false);
      } else {
        // The "new" page may be kept alive for back navigation: leave it empty.
        setForm(initial(null));
        setLines([]);
        setLinesDirty(false);
        router.replace(`/admin/orders/${saved.id}`);
      }
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!current) return;
    try {
      await adminApi(`/orders/${current.id}/`, { method: "DELETE" });
      toast.success("Захиалга устгагдлаа");
      router.replace("/admin/orders");
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  return (
    <form onSubmit={submit}>
      <Link href="/admin/orders" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Захиалга
      </Link>
      <PageHeader
        title={current ? `Захиалга ${current.number}` : "Шинэ захиалга"}
        description={current ? `${formatDate(current.created_at)} · ${current.payment_method_display}` : "Утсаар авсан захиалгыг гараар бүртгэнэ"}
        actions={
          <>
            {current && (
              <>
                <OrderStatusBadge status={current.status} label={current.status_display} />
                <PaymentStatusBadge status={current.payment_status} label={current.payment_status_display} />
                <Button variant="outline" asChild>
                  <Link href={`/orders/${current.token}`} target="_blank">
                    Хэрэглэгчийн хуудас
                  </Link>
                </Button>
                <ConfirmDelete
                  title="Захиалгыг устгах уу?"
                  description="Захиалга бүр мөсөн устна. Цуцлаагүй бол барааны үлдэгдэл буцаж нэмэгдэнэ."
                  onConfirm={remove}
                  trigger={
                    <Button type="button" variant="outline" className="text-destructive hover:text-destructive">
                      Устгах
                    </Button>
                  }
                />
              </>
            )}
            <Button type="submit" disabled={busy}>
              {busy && <Loader2 className="animate-spin" />}
              Хадгалах
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Бараа</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <ProductPicker onPick={addProduct} />
              {errors.item_inputs && <p className="text-sm text-destructive">{errors.item_inputs}</p>}
              <div className="overflow-x-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Бараа</TableHead>
                      <TableHead className="w-32">Нэгж үнэ</TableHead>
                      <TableHead className="w-24">Тоо</TableHead>
                      <TableHead className="text-right">Дүн</TableHead>
                      <TableHead className="w-10" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lines.map((l) => (
                      <TableRow key={l.key}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Thumb src={l.image} alt={l.name} />
                            <div className="min-w-0">
                              <div className="max-w-xs truncate font-medium">
                                {l.product ? (
                                  <Link href={`/admin/products/${l.product}`} className="hover:underline">
                                    {l.name}
                                  </Link>
                                ) : (
                                  l.name
                                )}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {l.sku}
                                {l.product === null && " · каталогоос устгагдсан"}
                                {l.stock !== undefined && ` · үлдэгдэл ${l.stock}`}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            value={l.unit_price}
                            onChange={(e) => updateLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, unit_price: e.target.value } : x)))}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={1}
                            value={l.quantity}
                            onChange={(e) => updateLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, quantity: e.target.value } : x)))}
                            className="h-8"
                          />
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatPrice(Number(l.unit_price || 0) * Number(l.quantity || 0))}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            aria-label="Хасах"
                            onClick={() => updateLines((ls) => ls.filter((x) => x.key !== l.key))}
                          >
                            <Trash2 />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {lines.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                          Дээрх хайлтаас бараа нэмнэ үү.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="ml-auto grid w-full max-w-xs gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Барааны дүн</span>
                  <span className="tabular-nums">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Хүргэлт</span>
                  <Input
                    type="number"
                    min={0}
                    value={form.delivery_fee}
                    onChange={(e) => set("delivery_fee", e.target.value)}
                    className="h-8 w-32 text-right"
                  />
                </div>
                <Separator />
                <div className="flex justify-between text-base font-semibold">
                  <span>Нийт</span>
                  <span className="tabular-nums">{formatPrice(total)}</span>
                </div>
              </div>
              {linesDirty && current && (
                <p className="text-xs text-muted-foreground">Хадгалахад барааны үлдэгдэл шинэ жагсаалтын дагуу өөрчлөгдөнө.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Захиалагч</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <F label="Нэр" error={errors.customer_name}>
                <Input value={form.customer_name} onChange={(e) => set("customer_name", e.target.value)} required />
              </F>
              <F label="Утас" error={errors.phone}>
                <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} required />
              </F>
              <F label="И-мэйл" error={errors.email}>
                <Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
              </F>
              <F label="Хот / аймаг" error={errors.city}>
                <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
              </F>
              <div className="sm:col-span-2">
                <F label="Хаяг" error={errors.address}>
                  <Textarea rows={2} value={form.address} onChange={(e) => set("address", e.target.value)} required />
                </F>
              </div>
              <div className="sm:col-span-2">
                <F label="Нэмэлт тайлбар" error={errors.note}>
                  <Textarea rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} />
                </F>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Төлөв</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <F label="Захиалгын төлөв" error={errors.status}>
                <Select value={form.status} onValueChange={(v) => set("status", v as OrderStatus)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </F>
              <F label="Төлбөрийн төлөв" error={errors.payment_status}>
                <Select value={form.payment_status} onValueChange={(v) => set("payment_status", v as PaymentStatus)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </F>
              <F label="Төлбөрийн хэлбэр" error={errors.payment_method}>
                <Select value={form.payment_method} onValueChange={(v) => set("payment_method", v as PaymentMethod)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </F>
              <p className="text-xs text-muted-foreground">Цуцлагдсан болгоход бараа үлдэгдэлд буцаж нэмэгдэнэ.</p>
            </CardContent>
          </Card>
          {current && (
            <Card>
              <CardHeader>
                <CardTitle>Мэдээлэл</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2 text-sm">
                <Row label="Үүссэн">{formatDate(current.created_at)}</Row>
                <Row label="Зассан">{formatDate(current.updated_at)}</Row>
                {current.paid_at && <Row label="Төлсөн">{formatDate(current.paid_at)}</Row>}
                {current.qpay_invoice_id && <Row label="QPay нэхэмжлэх">{current.qpay_invoice_id}</Row>}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </form>
  );
}

function F({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-2">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

function ProductPicker({ onPick }: { onPick: (p: AdminProduct) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<AdminProduct[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const q = useDebounced(query, 250);
  const loading = loadedFor !== q;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    adminApi<Paginated<AdminProduct>>("/products/", { query: { search: q, page_size: 8, is_active: "true" } })
      .then((r) => {
        if (!cancelled) setResults(r.results);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadedFor(q);
      });
    return () => {
      cancelled = true;
    };
  }, [q, open]);

  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder="Бараа хайж нэмэх (нэр, код, OEM)..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="pl-8"
      />
      {open && (
        <div className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
          {loading && results.length === 0 && <Loader2 className="mx-auto my-3 size-4 animate-spin text-muted-foreground" />}
          {!loading && results.length === 0 && <p className="p-3 text-sm text-muted-foreground">Олдсонгүй.</p>}
          {results.map((p) => (
            <button
              key={p.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onPick(p);
                setQuery("");
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-sm p-2 text-left hover:bg-accent"
            >
              <Thumb src={p.image} alt={p.name} className="size-8" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">
                  {p.sku} · үлдэгдэл {p.stock}
                </div>
              </div>
              <span className="text-sm tabular-nums">{formatPrice(p.price)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
