import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import AdminSupportDashboard from "@/components/AdminSupportDashboard";
import { isAdminSession } from "@/lib/support-server";

export const metadata = {
  title: "Support Dashboard | StockLearners",
  robots: { index: false, follow: false },
};

export default async function AdminSupportPage() {
  const cookieStore = await cookies();
  if (!isAdminSession(cookieStore.get("admin_session")?.value)) {
    redirect("/admin");
  }

  return <AdminSupportDashboard />;
}
