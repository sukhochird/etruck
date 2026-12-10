import { permanentRedirect } from "next/navigation";

// Old category URLs now open the filtered product list.
export default async function CategoryRedirect({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  permanentRedirect(`/products?category=${encodeURIComponent(slug)}`);
}
