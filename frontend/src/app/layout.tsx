import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Oswald } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { DEMO_MODE } from "@/lib/api";
import { CartProvider } from "@/lib/cart";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin", "cyrillic"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: `Etruck | ${SITE.tagline}`, template: "%s | Etruck" },
  description: "Хүнд машин механизмын сэлбэг: Хово, Норд, Потон, экскаватор, бульдозер болон бүх төрлийн хүнд техникийн сэлбэг, дугуй, тос, шүүр.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="mn" className={`${inter.variable} ${oswald.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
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
      </body>
    </html>
  );
}
