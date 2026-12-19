import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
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
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
