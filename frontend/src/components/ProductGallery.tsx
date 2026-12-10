"use client";

import { useState } from "react";
import ProductImage from "./ProductImage";

export default function ProductGallery({ images, alt, badge }: { images: string[]; alt: string; badge?: string }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  return (
    <div>
      <div className="group relative overflow-hidden rounded-lg border border-gray-200 bg-white">
        <ProductImage
          src={images[index] ?? null}
          alt={alt}
          className="aspect-square w-full"
          sizes="(min-width: 1024px) 50vw, 100vw"
          priority
        />
        {badge && (
          <span className="absolute left-3 top-3 rounded bg-red-600 px-2.5 py-1 text-sm font-bold text-white">{badge}</span>
        )}
        {count > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Өмнөх зураг"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Дараагийн зураг"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden><path d="m9 18 6-6-6-6" /></svg>
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-ink/70 px-2.5 py-0.5 text-xs text-white">
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setIndex(i)}
              aria-label={`Зураг ${i + 1}`}
              className={`overflow-hidden rounded-md border-2 transition ${i === index ? "border-safety" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <ProductImage src={src} alt="" className="aspect-square w-full" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
