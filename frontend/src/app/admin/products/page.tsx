import ProductsPage from "@/components/admin/pages/ProductsPage";

// Signed-in admin pages render in the browser only (the token lives in localStorage).
export const instant = false;

export default function Page() {
  return <ProductsPage />;
}
