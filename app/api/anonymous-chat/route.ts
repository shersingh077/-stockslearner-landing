import "server-only";
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSupportSupabase } from "@/lib/support-server";

export const runtime = "nodejs";

const windows = new Map<string, { count: number; resetAt: number }>();

function visitorIdFromRequest(request: NextRequest) {
  return request.cookies.get("sl_visitor")?.value ||
    request.headers.get("x-anonymous-visitor-id")?.trim() ||
    "";
}

export async function GET(request: NextRequest) {
  const visitorId = visitorIdFromRequest(request);
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId)) {
    return NextResponse.json({ messages: [], visitorId: null });
  }
  try {
    const supabase = getSupportSupabase();
    const { data: conversation } = await supabase
      .from("anonymous_chat_conversations")
      .select("id")
      .eq("visitor_id", visitorId)
      .maybeSingle();
    if (!conversation) return NextResponse.json({ messages: [], visitorId });
    const { data, error } = await supabase
      .from("anonymous_chat_messages")
      .select("id,sender_type,message,created_at")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: true })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ messages: data ?? [], visitorId });
  } catch {
    return NextResponse.json({ error: "Chat temporarily unavailable." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const now = Date.now();
  const current = windows.get(ip);
  const window = current && current.resetAt > now ? current : { count: 0, resetAt: now + 60_000 };
  window.count += 1;
  windows.set(ip, window);
  if (window.count > 12) return NextResponse.json({ error: "Please wait before sending another message." }, { status: 429 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const value = body as { message?: unknown; visitor_id?: unknown };
  const message = typeof value.message === "string"
    ? value.message.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 2000)
    : "";
  const suppliedVisitorId = typeof value.visitor_id === "string" ? value.visitor_id : "";
  const visitorId = /^[a-zA-Z0-9_-]{16,80}$/.test(suppliedVisitorId)
    ? suppliedVisitorId
    : crypto.randomBytes(24).toString("hex");
  if (!message) return NextResponse.json({ error: "Enter a message." }, { status: 400 });

  try {
    const supabase = getSupportSupabase();
    let { data: conversation, error } = await supabase
      .from("anonymous_chat_conversations")
      .select("id")
      .eq("visitor_id", visitorId)
      .maybeSingle();
    if (error) throw error;
    if (!conversation) {
      const created = await supabase
        .from("anonymous_chat_conversations")
        .insert({ visitor_id: visitorId })
        .select("id")
        .single();
      if (created.error) throw created.error;
      conversation = created.data;
    }
    const inserted = await supabase
      .from("anonymous_chat_messages")
      .insert({ conversation_id: conversation!.id, sender_type: "visitor", message })
      .select("id")
      .single();
    if (inserted.error) throw inserted.error;

    const response = NextResponse.json({ ok: true, visitorId });
    response.cookies.set({ name: "sl_visitor", value: visitorId, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch {
    return NextResponse.json({ error: "Chat temporarily unavailable." }, { status: 503 });
  }
}
