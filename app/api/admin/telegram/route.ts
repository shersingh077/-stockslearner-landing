import "server-only";
import { NextResponse } from "next/server";
import { getSupportSupabase, requireAdminSession, writeAdminAuditLog } from "@/lib/support-server";

export const runtime = "nodejs";

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }
  try {
    const supabase = getSupportSupabase();
    const { data, error } = await supabase
      .from("telegram_posts")
      .select("id, telegram_message_id, post_text, post_link, photo_file_id, posted_at, status")
      .in("status", ["needs_review", "approved", "hidden"])
      .order("posted_at", { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ posts: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Telegram posts database unavailable." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }
  const body = await request.json();
  const id = Number(body?.id);
  const action = String(body?.action || "");
  if (!Number.isSafeInteger(id) || id < 1 || !["approve", "reject", "hide", "delete"].includes(action)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  try {
    const supabase = getSupportSupabase();
    if (action === "delete") {
      const { error } = await supabase.from("telegram_posts").delete().eq("id", id);
      if (error) throw error;
    } else {
      const { error } = await supabase
        .from("telegram_posts")
        .update({ status: action === "approve" ? "approved" : "hidden" })
        .eq("id", id);
      if (error) throw error;
    }
    await writeAdminAuditLog(`telegram_post_${action}`, "telegram_post", String(id));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to update Telegram post." }, { status: 503 });
  }
}
