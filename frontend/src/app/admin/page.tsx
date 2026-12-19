import DashboardPage from "@/components/admin/pages/DashboardPage";

// Signed-in admin pages render in the browser only (the token lives in localStorage).
export const instant = false;

export default function Page() {
  return <DashboardPage />;
}
