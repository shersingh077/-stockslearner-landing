import { redirect } from "next/navigation";
import { getSupportSupabase, requireAdminSession } from "@/lib/support-server";

export default async function AdminLeadsPage() {
  if (!(await requireAdminSession())) redirect("/404");
  let leads: Array<{ id:number; name:string|null; email:string|null; phone:string|null; message:string; plan:string|null; source_page:string|null; status:string; created_at:string }> = [];
  try {
    const supabase = getSupportSupabase();
    const { data } = await supabase.from("enquiries").select("id,name,email,phone,message,plan,source_page,status,created_at").order("created_at",{ascending:false}).limit(200);
    leads = data ?? [];
  } catch {}
  return (
    <main className="min-h-screen bg-[#0B1220] px-5 py-10 text-[#E6ECF5]">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4"><h1 className="text-3xl font-extrabold">Leads and enquiries</h1><a href="/api/admin/leads/export" className="rounded-xl border border-white/[0.10] px-4 py-2 text-sm font-bold">Export CSV</a></div>
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#111A2E]">
          <table className="w-full min-w-[760px] text-left text-sm"><thead className="text-[#93A1B8]"><tr><th className="p-4">Date</th><th className="p-4">Name</th><th className="p-4">Contact</th><th className="p-4">Plan</th><th className="p-4">Status</th></tr></thead><tbody>{leads.map((lead)=><tr key={lead.id} className="border-t border-white/[0.06]"><td className="p-4">{new Date(lead.created_at).toLocaleString("en-IN")}</td><td className="p-4">{lead.name||"—"}</td><td className="p-4">{lead.email||lead.phone||"—"}</td><td className="p-4">{lead.plan||"—"}</td><td className="p-4">{lead.status}</td></tr>)}</tbody></table>
        </div>
      </div>
    </main>
  );
}
