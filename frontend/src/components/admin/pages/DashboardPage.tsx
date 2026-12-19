"use client";

import { AlertTriangle, Banknote, Clock, Package, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OrderStatusBadge, PageHeader, PaymentStatusBadge, Thumb } from "@/components/admin/common";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adminApi, errorText, formatDate, type Stats } from "@/lib/admin/api";
import { formatPrice } from "@/lib/api";

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<Stats>("/stats/").then(setStats).catch((e) => setError(errorText(e)));
  }, []);

  const tiles = stats
    ? [
        { label: "Шинэ захиалга", value: stats.orders_new, hint: `Өнөөдөр ${stats.orders_today}`, icon: ShoppingCart, href: "/admin/orders?status=new" },
        { label: "Төлбөр хүлээгдэж буй", value: stats.orders_unpaid, hint: `Нийт ${stats.orders_total} захиалга`, icon: Clock, href: "/admin/orders?payment_status=pending" },
        { label: "Орлого (30 хоног)", value: formatPrice(stats.revenue_30d), hint: `Нийт ${formatPrice(stats.revenue_total)}`, icon: Banknote },
        { label: "Идэвхтэй бараа", value: stats.products_active, hint: `Дууссан ${stats.products_out_of_stock}`, icon: Package, href: "/admin/products" },
      ]
    : [];

  return (
    <>
      <PageHeader title="Хяналтын самбар" description="Дэлгүүрийн ерөнхий байдал" />
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats
          ? tiles.map(({ label, value, hint, icon: Icon, href }) => {
              const body = (
                <Card className="gap-2 py-5 transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between px-5">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                    <Icon className="size-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent className="px-5">
                    <div className="text-2xl font-semibold tabular-nums">{value}</div>
                    <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
                  </CardContent>
                </Card>
              );
              return href ? (
                <Link key={label} href={href}>
                  {body}
                </Link>
              ) : (
                <div key={label}>{body}</div>
              );
            })
          : Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[118px] rounded-xl" />)}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Сүүлийн захиалгууд</CardTitle>
            <Link href="/admin/orders" className="text-sm text-muted-foreground hover:text-foreground">
              Бүгдийг харах
            </Link>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Дугаар</TableHead>
                  <TableHead>Захиалагч</TableHead>
                  <TableHead>Төлөв</TableHead>
                  <TableHead>Төлбөр</TableHead>
                  <TableHead className="pr-6 text-right">Дүн</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats?.recent_orders.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="pl-6">
                      <Link href={`/admin/orders/${o.id}`} className="font-medium hover:underline">
                        {o.number}
                      </Link>
                      <div className="text-xs text-muted-foreground">{formatDate(o.created_at)}</div>
                    </TableCell>
                    <TableCell>
                      <div>{o.customer_name}</div>
                      <div className="text-xs text-muted-foreground">{o.phone}</div>
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={o.status} label={o.status_display} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={o.payment_status} label={o.payment_status_display} />
                    </TableCell>
                    <TableCell className="pr-6 text-right tabular-nums">{formatPrice(o.total)}</TableCell>
                  </TableRow>
                ))}
                {stats && stats.recent_orders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                      Захиалга алга байна.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500" />
              Үлдэгдэл бага бараа
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {stats?.low_stock.map((p) => (
              <Link key={p.id} href={`/admin/products/${p.id}`} className="flex items-center gap-3 rounded-md p-1 hover:bg-muted">
                <Thumb src={p.image} alt={p.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.sku}</div>
                </div>
                <span className={p.stock === 0 ? "text-sm font-semibold text-destructive" : "text-sm font-semibold text-amber-600"}>
                  {p.stock}
                </span>
              </Link>
            ))}
            {stats && stats.low_stock.length === 0 && <p className="text-sm text-muted-foreground">Бүх бараа хангалттай байна.</p>}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
