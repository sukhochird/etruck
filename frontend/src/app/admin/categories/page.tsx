import CategoriesPage from "@/components/admin/pages/CategoriesPage";

// Signed-in admin pages render in the browser only (the token lives in localStorage).
export const instant = false;

export default function Page() {
  return <CategoriesPage />;
}
