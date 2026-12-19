"use client";

import { Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import ProductForm from "@/components/admin/ProductForm";
import { adminApi, errorText, type AdminProduct } from "@/lib/admin/api";

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi<AdminProduct>(`/products/${id}/`).then(setProduct).catch((e) => setError(errorText(e)));
  }, [id]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!product) return <Loader2 className="mx-auto mt-20 size-6 animate-spin text-muted-foreground" />;
  return <ProductForm key={product.id} product={product} />;
}
