"use client";

import { Loader2, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { ConfirmDelete, OrderStatusBadge, PageHeader, Pager, PaymentStatusBadge, useDebounced } from "@/components/admin/common";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  adminApi,
  errorText,
  formatDate,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type AdminOrder,
  type Paginated,
} from "@/lib/admin/api";
import { formatPrice } from "@/lib/api";

const PAGE_SIZE = 20;
const ALL = "all";

export default function OrdersPage() {
  const params = useSearchParams();
  const router = useRouter();
  const [data, setData] = useState<Paginated<AdminOrder> | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? ALL);
  const [payment, setPayment] = useState(params.get("payment_status") ?? ALL);
  const [method, setMethod] = useState(ALL);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const q = useDebounced(search);

  const load = useCallback(() => {
    adminApi<Paginated<AdminOrder>>("/orders/", {
      query: {
        page,
        page_size: PAGE_SIZE,
        search: q,
        status: status === ALL ? "" : status,
        payment_status: payment === ALL ? "" : payment,
        payment_method: method === ALL ? "" : method,
        date_from: dateFrom,
        date_to: dateTo,
      },
    })
      .then(setData)
      .catch((e) => toast.error(errorText(e)));
  }, [page, q, status, payment, method, dateFrom, dateTo]);
  useEffect(load, [load]);

  const filter = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  async function remove(o: AdminOrder) {
    try {
      await adminApi(`/orders/${o.id}/`, { method: "DELETE" });
      toast.success("Захиалга устгагдлаа");
      load();
    } catch (e) {
      toast.error(errorText(e));
    }
  }

  return (
    <>
      <PageHeader
        title="Захиалга"
        description="Захиалгын төлөв, төлбөрийг эндээс удирдана"
        actions={
          <Button asChild>
            <Link href="/admin/orders/new">
              <Plus /> Захиалга нэмэх
            </Link>
          </Button>
        }
      />
      <Card className="gap-0 py-0">
        <div className="flex flex-wrap items-center gap-3 border-b p-4">
          <div className="relative min-w-56 flex-1">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Дугаар, нэр, утас, барааны кодоор хайх..."
              value={search}
              onChange={(e) => filter(setSearch)(e.target.value)}
              className="pl-8"
            />
          </div>
          <Select value={status} onValueChange={filter(setStatus)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх төлөв</SelectItem>
              {ORDER_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={payment} onValueChange={filter(setPayment)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх төлбөр</SelectItem>
              {PAYMENT_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={method} onValueChange={filter(setMethod)}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>Бүх хэлбэр</SelectItem>
              {PAYMENT_METHODS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            <Input type="date" value={dateFrom} onChange={(e) => filter(setDateFrom)(e.target.value)} className="w-40" aria-label="Эхлэх огноо" />
            <span className="text-muted-foreground">-</span>
            <Input type="date" value={dateTo} onChange={(e) => filter(setDateTo)(e.target.value)} className="w-40" aria-label="Дуусах огноо" />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-4">Дугаар</TableHead>
              <TableHead>Захиалагч</TableHead>
              <TableHead className="hidden md:table-cell">Бараа</TableHead>
              <TableHead>Төлөв</TableHead>
              <TableHead>Төлбөр</TableHead>
              <TableHead className="text-right">Дүн</TableHead>
              <TableHead className="w-12 pr-4" />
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
            {data?.results.map((o) => (
              <TableRow key={o.id} className="cursor-pointer" onClick={() => router.push(`/admin/orders/${o.id}`)}>
                <TableCell className="pl-4">
                  <div className="font-medium">{o.number}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(o.created_at)}</div>
                </TableCell>
                <TableCell>
                  <div>{o.customer_name}</div>
                  <div className="text-xs text-muted-foreground">{o.phone}</div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {o.item_count} төрөл · {o.payment_method_display}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={o.status} label={o.status_display} />
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={o.payment_status} label={o.payment_status_display} />
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">{formatPrice(o.total)}</TableCell>
                <TableCell className="pr-4" onClick={(e) => e.stopPropagation()}>
                  <ConfirmDelete
                    title={`${o.number} захиалгыг устгах уу?`}
                    description="Захиалга бүр мөсөн устна. Цуцлаагүй бол барааны үлдэгдэл буцаж нэмэгдэнэ. Ихэнх тохиолдолд төлөвийг Цуцлагдсан болгох нь зөв."
                    onConfirm={() => remove(o)}
                  />
                </TableCell>
              </TableRow>
            ))}
            {data && data.results.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
                  Захиалга олдсонгүй.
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
