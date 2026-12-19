"use client";

import { Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import OrderForm from "@/components/admin/OrderForm";
import { adminApi, errorText, type AdminOrder } from "@/lib/admin/api";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<AdminOrder | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<AdminOrder>(`/orders/${id}/`).then(setOrder).catch((e) => setError(errorText(e)));
  }, [id]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!order) return <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted-foreground" />;
  return <OrderForm key={order.id} order={order} />;
}
