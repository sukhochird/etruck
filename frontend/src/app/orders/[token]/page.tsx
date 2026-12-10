"use client";

import { use, useCallback, useEffect, useState } from "react";
import { api, formatPrice, type Order } from "@/lib/api";

export default function OrderPage({ params }: PageProps<"/orders/[token]">) {
  const { token } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    api<Order>(`/orders/${token}/`).then(setOrder).catch(() => setError(true));
  }, [token]);

  const checkPayment = useCallback(async () => {
    setChecking(true);
    try {
      setOrder(await api<Order>(`/orders/${token}/check-payment/`, { method: "POST" }));
    } finally {
      setChecking(false);
    }
  }, [token]);

  // Poll QPay status every 5s while the QR is shown.
  const waitingQpay = order?.payment_method === "qpay" && order.payment_status === "pending" && !!order.qpay_qr_image;
  useEffect(() => {
    if (!waitingQpay) return;
    const id = setInterval(() => {
      api<Order>(`/orders/${token}/check-payment/`, { method: "POST" }).then(setOrder).catch(() => {});
    }, 5000);
    return () => clearInterval(id);
  }, [waitingQpay, token]);

  if (error) return <p className="py-20 text-center text-gray-500">Захиалга олдсонгүй.</p>;
  if (!order) return <p className="py-20 text-center text-gray-500">Ачаалж байна...</p>;

  const paid = order.payment_status === "paid";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-lg bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-sm text-gray-500">Захиалгын дугаар</p>
            <h1 className="font-display text-3xl font-bold">{order.number}</h1>
          </div>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${paid ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
            {order.payment_status_display}
          </span>
        </div>
        <p className="mt-2 text-sm text-gray-600">Захиалга амжилттай бүртгэгдлээ. Төлөв: {order.status_display}</p>

        {!paid && order.payment_method === "qpay" && (
          <div className="mt-6 rounded-lg border-2 border-safety p-5 text-center">
            <h2 className="font-semibold">QPay-ээр төлөх: {formatPrice(order.total)}</h2>
            {order.qpay_qr_image ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`data:image/png;base64,${order.qpay_qr_image}`} alt="QPay QR" className="mx-auto mt-4 w-56" />
                <p className="mt-2 text-sm text-gray-500">Банкны аппаар QR кодыг уншуулна уу.</p>
                {order.qpay_urls.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:hidden">
                    {order.qpay_urls.map((u) => (
                      <a key={u.name} href={u.link} className="flex flex-col items-center gap-1 text-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u.logo} alt="" className="h-10 w-10 rounded-lg" />
                        {u.description ?? u.name}
                      </a>
                    ))}
                  </div>
                )}
                <button onClick={checkPayment} disabled={checking} className="mt-4 rounded-md bg-ink px-4 py-2 text-white disabled:opacity-50">
                  {checking ? "Шалгаж байна..." : "Төлбөр шалгах"}
                </button>
              </>
            ) : (
              <p className="mt-3 text-sm text-gray-600">QPay нэхэмжлэх үүсгэж чадсангүй. Бид тантай утсаар холбогдох болно.</p>
            )}
          </div>
        )}

        {!paid && order.payment_method === "bank_transfer" && order.bank && (
          <div className="mt-6 rounded-lg border-2 border-safety p-5">
            <h2 className="font-semibold">Дансаар шилжүүлэх</h2>
            <dl className="mt-3 grid grid-cols-3 gap-y-2 text-sm">
              <dt className="text-gray-500">Банк</dt><dd className="col-span-2 font-medium">{order.bank.bank}</dd>
              <dt className="text-gray-500">Дансны дугаар</dt><dd className="col-span-2 font-mono font-medium">{order.bank.account_number}</dd>
              <dt className="text-gray-500">Хүлээн авагч</dt><dd className="col-span-2 font-medium">{order.bank.account_name}</dd>
              <dt className="text-gray-500">Дүн</dt><dd className="col-span-2 font-bold">{formatPrice(order.total)}</dd>
              <dt className="text-gray-500">Гүйлгээний утга</dt><dd className="col-span-2 font-mono font-bold">{order.bank.reference}</dd>
            </dl>
            <p className="mt-3 text-xs text-gray-500">Гүйлгээний утга дээр захиалгын дугаараа заавал бичнэ үү. Төлбөр орсны дараа бид захиалгыг баталгаажуулна.</p>
          </div>
        )}

        <h2 className="mt-8 font-semibold">Бараа</h2>
        <ul className="mt-2 divide-y text-sm">
          {order.items.map((i) => (
            <li key={i.sku} className="flex justify-between py-2">
              <span>{i.product_name} <span className="text-gray-500">x{i.quantity}</span></span>
              <span>{formatPrice(i.line_total)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t pt-3 text-lg">
          <span>Нийт</span>
          <span className="font-display font-bold">{formatPrice(order.total)}</span>
        </div>

        <div className="mt-6 text-sm text-gray-600">
          <p>{order.customer_name}, {order.phone}</p>
          <p>{order.city}, {order.address}</p>
        </div>
        <p className="mt-6 text-xs text-gray-400">Энэ хуудасны холбоосыг хадгалж захиалгынхаа төлөвийг шалгаарай.</p>
      </div>
    </div>
  );
}
