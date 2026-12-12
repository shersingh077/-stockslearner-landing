import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/support-server";

export default async function AdminChatLayout({ children }: { children: React.ReactNode }) {
  if (!(await requireAdminSession())) redirect("/404");
  return children;
}
