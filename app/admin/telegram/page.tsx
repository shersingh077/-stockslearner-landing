import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import TelegramPostsAdmin from "@/components/TelegramPostsAdmin";
import { isAdminSession } from "@/lib/support-server";

export default async function TelegramAdminPage() {
  const cookieStore = await cookies();
  if (!isAdminSession(cookieStore.get("admin_session")?.value)) redirect("/admin");
  return <TelegramPostsAdmin />;
}
