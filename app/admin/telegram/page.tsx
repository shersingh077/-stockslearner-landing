import { redirect } from "next/navigation";
import TelegramPostsAdmin from "@/components/TelegramPostsAdmin";
import { requireAdminSession } from "@/lib/support-server";

export default async function TelegramAdminPage() {
  if (!(await requireAdminSession())) redirect("/404");
  return <TelegramPostsAdmin />;
}
