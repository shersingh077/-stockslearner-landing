import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/support-server";

export default async function AdminSettingsPage() {
  if (!(await requireAdminSession())) redirect("/404");
  const names = ["NEXT_PUBLIC_SUPABASE_URL","NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY","SUPABASE_SECRET_KEY","SESSION_SECRET","ADMIN_EMAILS","ADMIN_TELEGRAM_CHAT_ID","TELEGRAM_BOT_TOKEN","TELEGRAM_WEBHOOK_SECRET","TELEGRAM_CHANNEL_USERNAME"];
  return (
    <main className="min-h-screen bg-[#0B1220] px-5 py-10 text-[#E6ECF5]">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-extrabold">Settings status</h1>
        <div className="mt-6 rounded-2xl border border-white/[0.08] bg-[#111A2E]">{names.map((name)=><div key={name} className="flex justify-between border-b border-white/[0.06] px-5 py-4 text-sm"><span>{name}</span><strong className={process.env[name]?"text-emerald-300":"text-amber-300"}>{process.env[name]?"OK":"MISSING"}</strong></div>)}</div>
      </div>
    </main>
  );
}
