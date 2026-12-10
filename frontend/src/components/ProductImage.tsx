import Image from "next/image";

type Props = { src: string | null; alt: string; className?: string; sizes?: string; priority?: boolean };

export default function ProductImage({ src, alt, className = "", sizes = "(min-width: 1024px) 25vw, 50vw", priority }: Props) {
  if (!src) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-gray-300 ${className}`}>
        <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v4M12 19v4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M1 12h4M19 12h4M4.2 19.8 7 17M17 7l2.8-2.8" />
        </svg>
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
