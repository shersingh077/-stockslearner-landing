import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getSupportSupabase } from "@/lib/support-server";

export const runtime = "nodejs";

const allowedNames = new Set([
  "join_telegram_click",
  "telegram_post_card_click",
  "vip_plan_click",
  "vip_enquire_click",
  "chat_open",
  "chat_message_sent",
  "contact_form_submit",
  "calculator_used",
  "news_outbound_click",
  "market_today_view",
  "index_page_view",
  "language_toggle",
  "page_view",
]);

const windows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const now = Date.now();
  const current = windows.get(ip);
  const window = current && current.resetAt > now ? current : { count: 0, resetAt: now + 60_000 };
  window.count += 1;
  windows.set(ip, window);
  if (window.count > 60) return NextResponse.json({ ok: true });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }
  const value = body as { name?: unknown; props?: unknown; page_path?: unknown; session_id?: unknown };
  const name = typeof value.name === "string" ? value.name.slice(0, 80) : "";
  if (!allowedNames.has(name) || typeof value.props !== "object" || value.props === null) {
    return NextResponse.json({ ok: true });
  }
  const sessionId = typeof value.session_id === "string" ? value.session_id.slice(0, 80) : "";
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(sessionId)) return NextResponse.json({ ok: true });

  const safeProps: Record<string, string | number | boolean> = {};
  for (const [key, prop] of Object.entries(value.props).slice(0, 12)) {
    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(key)) continue;
    if (typeof prop === "string") safeProps[key] = prop.slice(0, 120);
    else if (typeof prop === "number" && Number.isFinite(prop)) safeProps[key] = prop;
    else if (typeof prop === "boolean") safeProps[key] = prop;
  }

  const pagePath = typeof value.page_path === "string"
    ? value.page_path.replace(/[^a-zA-Z0-9/_?&=-]/g, "").slice(0, 200)
    : "/";
  const referrer = request.headers.get("referer");
  let referrerDomain: string | null = null;
  if (referrer) {
    try {
      const host = new URL(referrer).hostname;
      referrerDomain = host === "stockslearner.online" ? null : host.slice(0, 120);
    } catch {
      referrerDomain = null;
    }
  }
  const ua = request.headers.get("user-agent")?.toLowerCase() || "";
  const deviceType = /mobile|android|iphone/.test(ua) ? "mobile" : /tablet|ipad/.test(ua) ? "tablet" : "desktop";

  try {
    const supabase = getSupportSupabase();
    await supabase.from("analytics_events").insert({
      event_name: name,
      props: safeProps,
      page_path: pagePath,
      referrer_domain: referrerDomain,
      device_type: deviceType,
      region: null,
      session_id: sessionId,
    });
    if (name === "page_view") {
      await supabase.from("page_views").insert({
        session_id: sessionId,
        path: pagePath,
        referrer_domain: referrerDomain,
        device_type: deviceType,
        region: null,
      });
    }
  } catch {
    // Analytics must fail silently.
  }
  return NextResponse.json({ ok: true });
}
