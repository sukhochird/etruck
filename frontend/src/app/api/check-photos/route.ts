// TEMPORARY: verifies that every stock photo URL resolves. Removed before merging.
import { CATEGORY_PHOTOS, HERO_PHOTO, HERO_SIDE_PHOTOS, PRODUCT_PHOTOS } from "@/lib/photos";

export async function GET() {
  const urls = [...new Set([HERO_PHOTO, ...HERO_SIDE_PHOTOS, ...Object.values(CATEGORY_PHOTOS), ...Object.values(PRODUCT_PHOTOS)])];
  const results = await Promise.all(
    urls.map(async (u) => {
      try {
        const r = await fetch(u.replace("w=1200", "w=50"), { method: "GET", cache: "no-store" });
        return [u.split("/")[3].split("?")[0], r.status];
      } catch (e) {
        return [u, String(e)];
      }
    }),
  );
  const bad = results.filter(([, s]) => s !== 200);
  return Response.json({ total: results.length, bad, results });
}
