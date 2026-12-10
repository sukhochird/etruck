// TEMPORARY: verifies that every stock photo URL resolves. Removed before merging.
import { CATEGORY_PHOTOS, HERO_PHOTO, HERO_SIDE_PHOTOS, PRODUCT_PHOTOS } from "@/lib/photos";

export async function GET() {
  const urls = [...new Set([HERO_PHOTO, ...HERO_SIDE_PHOTOS, ...Object.values(CATEGORY_PHOTOS), ...Object.values(PRODUCT_PHOTOS)])];
  const results = await Promise.all(
    urls.map(async (u) => {
      const r = await fetch(u.replace("w=1200&q=75", "w=160&h=120&q=50"), { cache: "no-store" });
      const b64 = Buffer.from(await r.arrayBuffer()).toString("base64");
      return { id: u.split("/")[3].split("?")[0], status: r.status, b64 };
    }),
  );
  return Response.json(results);
}
