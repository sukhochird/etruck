import { permanentRedirect } from "next/navigation";

// Old search URLs now open the filtered product list.
export default async function SearchRedirect({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  permanentRedirect(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
}
