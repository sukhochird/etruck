import { Suspense } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DEMO_MODE } from "@/lib/api";
import { CartProvider } from "@/lib/cart";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      {DEMO_MODE && (
        <div className="bg-safety px-4 py-1.5 text-center text-xs font-medium text-ink">
          Туршилтын хувилбар: бараа, захиалга нь жишээ өгөгдөл.
        </div>
      )}
      <Suspense fallback={<div className="h-[118px] bg-ink" />}>
        <Header />
      </Suspense>
      <main className="flex-1">
        <Suspense fallback={<p className="py-20 text-center text-gray-400">Ачаалж байна...</p>}>{children}</Suspense>
      </main>
      <Footer />
    </CartProvider>
  );
}
