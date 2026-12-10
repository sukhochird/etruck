import { Cog } from "lucide-react";
import Image from "next/image";

type Props = { src: string | null; alt: string; className?: string; sizes?: string; priority?: boolean };

export default function ProductImage({ src, alt, className = "", sizes = "(min-width: 1024px) 25vw, 50vw", priority }: Props) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-300 ${className}`}>
        <Cog className="h-14 w-14" strokeWidth={1.25} aria-hidden />
      </div>
    );
  }
  if (src.startsWith("https://images.unsplash.com/")) {
    return (
      <div className={`relative overflow-hidden bg-gray-100 ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition duration-300 group-hover:scale-105" />
      </div>
    );
  }
  // Uploaded images come from the Django media server; plain <img> avoids per-host next/image config.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`object-contain bg-white ${className}`} />;
}
