import "server-only";
import { NextRequest, NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSupportSupabase } from "@/lib/support-server";

export const runtime = "nodejs";

const tipPattern = /\b(buy|sell|target|stoploss|stop-loss|guaranteed|tip)\b|खरीदो|बेचो|टारगेट|स्टॉपलॉस|गारंटी|टिप/i;
const windows = new Map<string, { count: number; resetAt: number }>();

function safeText(value: unknown, limit = 4000) {
  return typeof value === "string"
    ? value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit)
    : "";
}

export async function POST(request: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const supplied = request.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!secret || !supplied || supplied.length !== secret.length ||
      !crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(secret))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "telegram";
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

  const update = body as {
    channel_post?: {
      message_id?: number;
      chat?: { id?: number; username?: string };
      date?: number;
      text?: string;
      caption?: string;
      photo?: Array<{ file_id?: string }>;
    };
    edited_channel_post?: unknown;
  };
  const post = update.channel_post || (update.edited_channel_post as typeof update.channel_post);
  if (!post || post.chat?.username?.toLowerCase() !== "stock_learner3") {
    return NextResponse.json({ ok: true });
  }

  const text = safeText(post.text || post.caption);
  const photoFileId = post.photo?.length ? safeText(post.photo.at(-1)?.file_id, 300) : null;
  const status = tipPattern.test(text) ? "needs_review" : "approved";
  const messageId = Number(post.message_id);
  if (!Number.isSafeInteger(messageId) || messageId < 1) return NextResponse.json({ ok: true });

  try {
    const supabase = getSupportSupabase();
    const postedAt = post.date ? new Date(post.date * 1000).toISOString() : new Date().toISOString();
    const postLink = `https://t.me/stock_learner3/${messageId}`;
    const { error } = await supabase.from("telegram_posts").upsert({
      telegram_message_id: messageId,
      channel_chat_id: post.chat?.id ?? null,
      channel_username: "stock_learner3",
      post_text: text,
      post_link: postLink,
      photo_file_id: photoFileId,
      posted_at: postedAt,
      status,
    }, { onConflict: "channel_chat_id,telegram_message_id", ignoreDuplicates: false });
    if (error) {
      console.error("TELEGRAM POST SAVE ERROR:", error);
    }
  } catch (error) {
    console.error("TELEGRAM POST DATABASE UNAVAILABLE:", error);
  }

  return NextResponse.json({ ok: true });
}
