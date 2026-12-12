import { NextRequest, NextResponse } from "next/server";
import { getSupportSupabase } from "@/lib/support-server";

export const runtime = "nodejs";

const windows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const now = Date.now();
  const current = windows.get(ip);
  const window = current && current.resetAt > now ? current : { count: 0, resetAt: now + 60_000 };
  window.count += 1;
  windows.set(ip, window);
  if (window.count > 5) return NextResponse.redirect(new URL("/contact?status=rate-limited", request.url), 303);

  const form = await request.formData();
  const name = String(form.get("name") || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 80);
  const email = String(form.get("email") || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 120);
  const message = String(form.get("message") || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, 2000);
  const consent = form.get("consent") === "on";
  if (!consent || !message) return NextResponse.redirect(new URL("/contact?status=invalid", request.url), 303);

  try {
    const supabase = getSupportSupabase();
    const { error } = await supabase.from("enquiries").insert({
      name,
      email,
      phone: email,
      message,
      source_page: "/contact",
      consent: true,
      status: "new",
    });
    if (error) throw error;
  } catch {
    return NextResponse.redirect(new URL("/contact?status=unavailable", request.url), 303);
  }
  return NextResponse.redirect(new URL("/contact?status=sent", request.url), 303);
}
