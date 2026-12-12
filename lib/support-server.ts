import "server-only";

import { cookies } from "next/headers";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

const CURSOR_TIMESTAMP_PATTERN =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/;

export function encodeSupportMessageCursor(message: {
  created_at: string;
  id: string | number;
}) {
  return Buffer.from(
    JSON.stringify({ createdAt: message.created_at, id: String(message.id) }),
  ).toString("base64url");
}

export function decodeSupportMessageCursor(cursor: string) {
  try {
    const value = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8"),
    ) as { createdAt?: unknown; id?: unknown };

    if (
      typeof value.createdAt !== "string" ||
      !CURSOR_TIMESTAMP_PATTERN.test(value.createdAt) ||
      Number.isNaN(new Date(value.createdAt).getTime()) ||
      (typeof value.id !== "string" && typeof value.id !== "number") ||
      !/^[A-Za-z0-9_-]{1,80}$/.test(String(value.id))
    ) {
      return null;
    }

    return { createdAt: value.createdAt, id: String(value.id) };
  } catch {
    return null;
  }
}

function constantTimeEqual(left: string, right: string) {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);

  return (
    leftBytes.length === rightBytes.length &&
    crypto.timingSafeEqual(leftBytes, rightBytes)
  );
}

export function getClientIdFromToken(token?: string) {
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return null;

  const [payload, signature, ...rest] = token.split(".");
  if (!payload || !signature || rest.length) return null;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  if (!constantTimeEqual(signature, expected)) return null;

  try {
    return Buffer.from(payload, "base64url").toString("utf8") || null;
  } catch {
    return null;
  }
}

export function isAdminSession(token?: string) {
  const secret = process.env.SESSION_SECRET;
  if (!token || !secret) return false;

  const [payload, signature, expires, ...rest] = token.split(".");
  if (!payload || !signature || !expires || rest.length) return false;
  if (Number(expires) < Date.now()) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${payload}.${expires}`)
    .digest("base64url");

  if (!constantTimeEqual(signature, expected)) return false;
  let email = "";
  try {
    email = Buffer.from(payload, "base64url").toString("utf8");
  } catch {
    return false;
  }
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.toLowerCase());
}

export async function getClientIdFromCookie() {
  const cookieStore = await cookies();
  return getClientIdFromToken(cookieStore.get("client_session")?.value);
}

export async function requireAdminSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session")?.value;
  const accessToken = cookieStore.get("admin_access_token")?.value;
  if (!isAdminSession(session) || !accessToken) return false;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishable) return false;
  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      headers: {
        apikey: publishable,
        Authorization: `Bearer ${accessToken}`,
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const user = await response.json() as { email?: string };
    const email = String(user.email || "").toLowerCase();
    const allowed = (process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean);
    return Boolean(email && allowed.includes(email));
  } catch {
    return false;
  }
}

export function getSupportSupabase(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    throw new Error("Support database configuration is missing.");
  }
  return createClient(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function writeAdminAuditLog(
  action: string,
  entityType?: string,
  entityId?: string,
  metadata: Record<string, unknown> = {},
) {
  try {
    const supabase = getSupportSupabase();
    const cookieStore = await cookies();
    const session = cookieStore.get("admin_session")?.value;
    const payload = session?.split(".")[0];
    const adminEmail = payload
      ? Buffer.from(payload, "base64url").toString("utf8")
      : null;
    await supabase.from("admin_audit_log").insert({
      admin_email: adminEmail,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
  } catch {
    // Audit logging must not block the admin action.
  }
}

export async function consumeSupportRateLimit(
  supabase: SupabaseClient,
  clientId: string,
  limit = 12,
  scope = "messages",
) {
  const { data, error } = await supabase.rpc("consume_support_rate_limit", {
    p_client_id: `${scope}:${clientId}`,
    p_limit: limit,
    p_window_seconds: 60,
  });

  if (error) {
    console.error("SUPPORT RATE LIMIT ERROR:", error);
    throw new Error("Support rate limiting is unavailable.");
  }

  return data === true;
}

export async function notifySupportTelegram(
  clientId: string,
  message: string,
): Promise<"sent" | "unconfigured" | "failed"> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

  if (!token || !chatId) return "unconfigured";

  const text = [
    "New StockLearners support message",
    `Client: ${clientId}`,
    "",
    message.slice(0, 2500),
  ].join("\n");

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
        signal: AbortSignal.timeout(5000),
      },
    );
    const result = (await response.json()) as { ok?: boolean };

    if (!response.ok || result.ok !== true) {
      console.error("SUPPORT TELEGRAM NOTIFICATION FAILED:", response.status);
      return "failed";
    }

    return "sent";
  } catch {
    console.error("SUPPORT TELEGRAM NOTIFICATION FAILED: request error");
    return "failed";
  }
}
