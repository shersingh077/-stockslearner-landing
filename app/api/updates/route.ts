import "server-only";
import { NextResponse } from "next/server";
import { getSupportSupabase } from "@/lib/support-server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = getSupportSupabase();
    const { data, error } = await supabase
      .from("telegram_posts")
      .select("telegram_message_id, post_text, post_link, photo_file_id, posted_at")
      .eq("status", "approved")
      .order("posted_at", { ascending: false })
      .limit(30);
    if (error) throw error;
    return NextResponse.json({ posts: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ posts: [], unavailable: true }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
