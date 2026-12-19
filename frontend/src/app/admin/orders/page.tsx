import OrdersPage from "@/components/admin/pages/OrdersPage";

// Signed-in admin pages render in the browser only (the token lives in localStorage).
export const instant = false;

export default function Page() {
  return <OrdersPage />;
}
