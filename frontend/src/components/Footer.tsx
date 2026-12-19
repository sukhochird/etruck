import { Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white/70">
      <div className="hazard-stripe h-1" />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 text-sm sm:grid-cols-3">
        <div>
          <div className="font-display text-2xl font-bold text-white">
            E<span className="text-safety">TRUCK</span>
          </div>
          <p className="mt-2">{SITE.tagline}</p>
        </div>
        <div>
          <div className="font-semibold text-white">Холбоо барих</div>
          <ul className="mt-2 space-y-1.5">
            <li>
              <a href={SITE.phoneHref} className="inline-flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4 text-safety" aria-hidden /> {SITE.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 break-all hover:text-white">
                <Mail className="h-4 w-4 shrink-0 text-safety" aria-hidden /> {SITE.email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-safety" aria-hidden /> Улаанбаатар хот
            </li>
          </ul>
        </div>
        <div>
          <div className="font-semibold text-white">Төлбөр</div>
          <p className="mt-2">QPay, дансаар шилжүүлэх</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © Etruck · Зургийн эх сурвалж: <a href="https://unsplash.com" className="underline hover:text-white">Unsplash</a>
      </div>
    </footer>
  );
}
