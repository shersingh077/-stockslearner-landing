import { redirect } from "next/navigation";
import AdminSupportDashboard from "@/components/AdminSupportDashboard";
import { requireAdminSession } from "@/lib/support-server";

export const metadata = {
  title: "Support Dashboard | StockLearners",
  robots: { index: false, follow: false },
};

export default async function AdminSupportPage() {
  if (!(await requireAdminSession())) {
    redirect("/admin");
  }

  return <AdminSupportDashboard />;
}
