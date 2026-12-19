import Image from "next/image";

/**
 * Full-bleed background photo. Built-in stock photos go through next/image;
 * photos uploaded in /admin come from the Django media server and use a plain <img>.
 */
export default function CoverPhoto({ src, sizes, priority, className = "" }: { src: string; sizes: string; priority?: boolean; className?: string }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    return <Image src={src} alt="" fill priority={priority} sizes={sizes} className={className} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className={`absolute inset-0 size-full ${className}`} />;
}
