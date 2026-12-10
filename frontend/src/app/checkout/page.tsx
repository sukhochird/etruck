"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, errorMessages, formatPrice, type Order, type PaymentInfo } from "@/lib/api";
import { useCart } from "@/lib/cart";

const input = "w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-safety";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, ready, clear } = useCart();
  const [info, setInfo] = useState<PaymentInfo | null>(null);
  const [method, setMethod] = useState<"qpay" | "bank_transfer">("qpay");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api<PaymentInfo>("/payment-info/").then((data) => {
      setInfo(data);
      if (data.methods.length) setMethod(data.methods[0].code);
    }).catch(() => setErrors(["Сервертэй холбогдож чадсангүй."]));
  }, []);

  if (!ready) return null;
  if (!items.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p>Сагс хоосон байна.</p>
        <Link href="/products" className="mt-4 inline-block text-safety-dark underline">Бараа үзэх</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrors([]);
    const form = new FormData(e.currentTarget);
    try {
      const order = await api<Order>("/orders/", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(form),
          payment_method: method,
          items: items.map((i) => ({ product: i.slug, quantity: i.quantity })),
        }),
      });
      clear();
      router.push(`/orders/${order.token}`);
    } catch (err) {
      setErrors(err instanceof ApiError ? errorMessages(err.data) : ["Сервертэй холбогдож чадсангүй."]);
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 font-display text-3xl font-semibold uppercase">Захиалга өгөх</h1>
      <form onSubmit={onSubmit} className="grid gap-6 md:grid-cols-3">
        <div className="space-y-4 rounded-lg bg-white p-6 md:col-span-2">
          <h2 className="font-semibold">Хүргэлтийн мэдээлэл</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">Нэр *<input name="customer_name" required className={input} /></label>
            <label className="block text-sm">Утас *<input name="phone" required inputMode="tel" className={input} /></label>
            <label className="block text-sm">И-мэйл<input name="email" type="email" className={input} /></label>
            <label className="block text-sm">Хот/аймаг<input name="city" defaultValue="Улаанбаатар" className={input} /></label>
          </div>
          <label className="block text-sm">Хаяг *<textarea name="address" required rows={2} className={input} /></label>
          <label className="block text-sm">Нэмэлт тайлбар (машины загвар, арлын дугаар г.м)<textarea name="note" rows={2} className={input} /></label>

          <h2 className="pt-2 font-semibold">Төлбөрийн хэлбэр</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {info?.methods.map((m) => (
              <label
                key={m.code}
                className={`cursor-pointer rounded-lg border-2 p-4 ${method === m.code ? "border-safety bg-safety/10" : "border-gray-200"}`}
              >
                <input type="radio" name="pm" className="sr-only" checked={method === m.code} onChange={() => setMethod(m.code)} />
                <div className="font-semibold">{m.label}</div>
                <div className="text-xs text-gray-500">
                  {m.code === "qpay" ? "Банкны аппаар QR уншуулж шууд төлнө" : `${info.bank.bank} данс руу шилжүүлнэ`}
                </div>
              </label>
            ))}
          </div>
        </div>

        <div className="h-fit space-y-3 rounded-lg bg-white p-5">
          <h2 className="font-semibold">Таны захиалга</h2>
          <ul className="space-y-1 text-sm">
            {items.map((i) => (
              <li key={i.slug} className="flex justify-between gap-2">
                <span className="line-clamp-1">{i.name} <span className="text-gray-500">x{i.quantity}</span></span>
                <span>{formatPrice(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between border-t pt-3 text-lg">
            <span>Нийт</span>
            <span className="font-display font-bold">{formatPrice(total)}</span>
          </div>
          {errors.length > 0 && (
            <ul className="rounded-md bg-red-50 p-3 text-sm text-red-700">
              {errors.map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}
          <button disabled={submitting || !info} className="w-full rounded-md bg-safety py-3 font-semibold hover:bg-safety-dark disabled:opacity-50">
            {submitting ? "Илгээж байна..." : "Захиалга батлах"}
          </button>
        </div>
      </form>
    </div>
  );
}
