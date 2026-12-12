import { NextRequest, NextResponse } from "next/server";
import { matchBotAnswer } from "@/lib/botKnowledge";

const windows = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const existing = windows.get(ip);
  const window = existing && existing.resetAt > now
    ? existing
    : { count: 0, resetAt: now + 60_000 };

  if (window.count >= 20) {
    return NextResponse.json({ error: "Too many requests. Please wait a minute." }, { status: 429 });
  }
  window.count += 1;
  windows.set(ip, window);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const message = typeof (body as { message?: unknown })?.message === "string"
    ? (body as { message: string }).message.trim().slice(0, 500)
    : "";

  if (!message) {
    return NextResponse.json({ error: "Please enter a question." }, { status: 400 });
  }

  const faq = matchBotAnswer(message);
  if (!faq) {
    return NextResponse.json({
      answer:
        "Mujhe is question ka verified answer nahi mila। Educational information के लिए website chat या Telegram team से बात करें।",
      href: "/chat",
      handoff: true,
    });
  }

  const advisoryRequest = /(buy|sell|target|guaranteed|prediction|pakka|कौनसा stock|kons[a|e] stock)/i.test(message);
  if (advisoryRequest) {
    return NextResponse.json({
      answer:
        "मैं buy/sell calls, targets या predictions नहीं दे सकता। Educational information only. Not investment advice. Markets involve risk.",
      href: "/disclaimer",
      handoff: true,
    });
  }

  return NextResponse.json({ answer: faq.answer, href: faq.href, handoff: false });
}
