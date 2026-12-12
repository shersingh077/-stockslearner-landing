import "server-only";
import { NextResponse } from "next/server";
import { getSupportSupabase, requireAdminSession, writeAdminAuditLog } from "@/lib/support-server";

export async function GET() {
  if (!(await requireAdminSession())) return new NextResponse("Not found", { status: 404 });
  try {
    const supabase = getSupportSupabase();
    const { data } = await supabase.from("enquiries").select("id,name,email,phone,message,plan,source_page,status,created_at").order("created_at",{ascending:false}).limit(10000);
    const rows = [["id","name","email","phone","message","plan","source_page","status","created_at"], ...(data ?? []).map((row)=>[row.id,row.name,row.email,row.phone,row.message,row.plan,row.source_page,row.status,row.created_at])];
    const csv = rows.map((row)=>row.map((value)=>`"${String(value ?? "").replace(/"/g,'""')}"`).join(",")).join("\n");
    await writeAdminAuditLog("export_leads","enquiries");
    return new NextResponse(csv,{headers:{"Content-Type":"text/csv","Content-Disposition":"attachment; filename=stocklearner-leads.csv"}});
  } catch {
    return new NextResponse("Unavailable",{status:503});
  }
}
