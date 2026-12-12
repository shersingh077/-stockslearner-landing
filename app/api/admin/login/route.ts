import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";

export const runtime = "nodejs";

const loginWindows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "admin";
  const now = Date.now();
  const current = loginWindows.get(ip);
  const window = current && current.resetAt > now ? current : { count: 0, resetAt: now + 15 * 60_000 };
  window.count += 1;
  loginWindows.set(ip, window);
  if (window.count > 5) return NextResponse.json({ error: "Too many failed login attempts. Try later." }, { status: 429 });

  const origin = request.headers.get("origin");
  if (origin && origin !== "https://stockslearner.online" && !origin.startsWith("http://localhost:")) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let email = "";
  let password = "";
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await request.json();
    email = String(body?.email || "").trim().slice(0, 254);
    password = String(body?.password || "").slice(0, 200);
  } else {
    const form = await request.formData();
    email = String(form.get("email") || "").trim().slice(0, 254);
    password = String(form.get("password") || "").slice(0, 200);
  }
  if (!email || !password) return NextResponse.json({ error: "Email and password are required." }, { status: 400 });

  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (!allowed.includes(email.toLowerCase())) {
    return NextResponse.json({ error: "Admin access denied." }, { status: 404 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishable) return NextResponse.json({ error: "Admin authentication is not configured." }, { status: 503 });

  try {
    const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: publishable, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await response.json();
    if (!response.ok || !data?.access_token || String(data?.user?.email || "").toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json({ error: "Invalid login." }, { status: 401 });
    }
    const secret = process.env.SESSION_SECRET;
    if (!secret) return NextResponse.json({ error: "Session configuration is missing." }, { status: 503 });

    const expires = Date.now() + 8 * 60 * 60_000;
    const payload = Buffer.from(email.toLowerCase()).toString("base64url");
    const signature = crypto.createHmac("sha256", secret).update(`${payload}.${expires}`).digest("base64url");
    const token = `${payload}.${signature}.${expires}`;
    const responseNext = NextResponse.json({ success: true });
    responseNext.cookies.set({ name: "admin_session", value: token, httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
    responseNext.cookies.set({ name: "admin_access_token", value: String(data.access_token), httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 8 * 60 * 60 });
    return responseNext;
  } catch {
    return NextResponse.json({ error: "Unable to authenticate." }, { status: 503 });
  }
}
