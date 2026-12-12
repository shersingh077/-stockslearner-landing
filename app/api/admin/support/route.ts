import { NextResponse } from "next/server";
import {
  decodeSupportMessageCursor,
  encodeSupportMessageCursor,
  getSupportSupabase,
  requireAdminSession,
} from "@/lib/support-server";

export const runtime = "nodejs";

const CONVERSATION_PAGE_SIZE = 50;
const MESSAGE_PAGE_SIZE = 50;
const conversationStatuses = ["open", "in_progress", "resolved"] as const;

export async function GET(request: Request) {
  try {
    if (!(await requireAdminSession())) {
      return NextResponse.json({ error: "Admin login required." }, { status: 401 });
    }

    const supabase = getSupportSupabase();
    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("client_id");

    if (clientId) {
      const before = searchParams.get("before");
      const cursor = before ? decodeSupportMessageCursor(before) : null;
      if (before && !cursor) {
        return NextResponse.json({ error: "Invalid message cursor." }, { status: 400 });
      }

      let messagesQuery = supabase
        .from("chat_messages")
        .select(
          "id, client_id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type",
        )
        .eq("client_id", clientId)
        .order("created_at", { ascending: false })
        .order("id", { ascending: false })
        .limit(MESSAGE_PAGE_SIZE);

      if (cursor) {
        messagesQuery = messagesQuery.or(
          `created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`,
        );
      }

      const { data: messages, error: messageError } = await messagesQuery;

      if (messageError) {
        console.error("ADMIN SUPPORT HISTORY ERROR:", messageError);
        return NextResponse.json(
          { error: "Unable to load this conversation." },
          { status: 503 },
        );
      }

      const { data: conversation, error: conversationError } = await supabase
        .from("support_conversations")
        .select("client_id")
        .eq("client_id", clientId)
        .maybeSingle();

      if (conversationError || !conversation) {
        console.error("ADMIN SUPPORT CONVERSATION LOOKUP ERROR:", conversationError);
        return NextResponse.json(
          { error: "Support conversation not found." },
          { status: 404 },
        );
      }

      const newestClientMessage = messages?.find(
        (message) => message.sender_type === "client",
      );
      if (newestClientMessage) {
        const { error: readError } = await supabase
          .from("support_conversations")
          .update({ admin_last_read_at: newestClientMessage.created_at })
          .eq("client_id", clientId);

        if (readError) {
          console.error("ADMIN SUPPORT READ UPDATE ERROR:", readError);
          return NextResponse.json(
            { error: "Conversation loaded but read state could not be updated." },
            { status: 503 },
          );
        }
      }

      const oldestMessage = messages?.at(-1);
      return NextResponse.json({
        messages: [...(messages ?? [])].reverse(),
        hasMore: (messages?.length ?? 0) === MESSAGE_PAGE_SIZE,
        nextBefore: oldestMessage
          ? encodeSupportMessageCursor(oldestMessage)
          : null,
      });
    }

    const requestedOffset = Number(searchParams.get("offset") ?? 0);
    const offset =
      Number.isSafeInteger(requestedOffset) && requestedOffset >= 0
        ? Math.min(requestedOffset, 100_000)
        : 0;
    const requestedStatus = searchParams.get("status");
    const status = conversationStatuses.includes(
      requestedStatus as (typeof conversationStatuses)[number],
    )
      ? requestedStatus
      : null;
    const search = (searchParams.get("q") ?? "").trim().slice(0, 100);

    const { data: conversations, error } = await supabase.rpc(
      "list_support_conversations",
      {
        p_search: search || null,
        p_status: status,
        p_limit: CONVERSATION_PAGE_SIZE,
        p_offset: offset,
      },
    );

    if (error) {
      console.error("ADMIN SUPPORT LIST ERROR:", error);
      return NextResponse.json(
        { error: "Unable to load support conversations. Check the support database migration." },
        { status: 503 },
      );
    }

    return NextResponse.json({
      conversations: conversations ?? [],
      hasMore: (conversations?.length ?? 0) === CONVERSATION_PAGE_SIZE,
      nextOffset: offset + (conversations?.length ?? 0),
      telegramConfigured: Boolean(
        process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_ADMIN_CHAT_ID,
      ),
    });
  } catch (error) {
    console.error("ADMIN SUPPORT GET ERROR:", error);
    return NextResponse.json(
      { error: "Unable to load support dashboard." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await requireAdminSession())) {
      return NextResponse.json({ error: "Admin login required." }, { status: 401 });
    }

    const body = await request.json();
    const clientId = String(body?.client_id ?? "").trim();
    const action = String(body?.action ?? "");

    if (!clientId) {
      return NextResponse.json({ error: "Conversation is required." }, { status: 400 });
    }

    const supabase = getSupportSupabase();

    if (action === "status") {
      const status = String(body?.status ?? "");
      if (!conversationStatuses.includes(status as (typeof conversationStatuses)[number])) {
        return NextResponse.json({ error: "Invalid conversation status." }, { status: 400 });
      }

      const { data, error } = await supabase
        .from("support_conversations")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("client_id", clientId)
        .select("client_id, status")
        .maybeSingle();

      if (error || !data) {
        console.error("ADMIN SUPPORT STATUS UPDATE ERROR:", error);
        return NextResponse.json(
          { error: "Unable to update conversation status." },
          { status: 503 },
        );
      }

      return NextResponse.json({ conversation: data });
    }

    if (action !== "reply") {
      return NextResponse.json({ error: "Invalid support action." }, { status: 400 });
    }

    const message = String(body?.message ?? "").trim();
    if (!message || message.length > 4000) {
      return NextResponse.json(
        { error: "Reply must contain 1 to 4,000 characters." },
        { status: 400 },
      );
    }

    const { data: conversation, error: lookupError } = await supabase
      .from("support_conversations")
      .select("client_id")
      .eq("client_id", clientId)
      .maybeSingle();

    if (lookupError || !conversation) {
      return NextResponse.json({ error: "Support conversation not found." }, { status: 404 });
    }

    const { data: savedMessage, error: insertError } = await supabase
      .from("chat_messages")
      .insert({
        client_id: clientId,
        sender_type: "admin",
        message,
        message_type: "text",
      })
      .select(
        "id, client_id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type",
      )
      .single();

    if (insertError) {
      console.error("ADMIN SUPPORT REPLY ERROR:", insertError);
      return NextResponse.json({ error: "Reply could not be saved." }, { status: 503 });
    }

    return NextResponse.json({ message: savedMessage }, { status: 201 });
  } catch (error) {
    console.error("ADMIN SUPPORT POST ERROR:", error);
    return NextResponse.json(
      { error: "Unable to process this support action." },
      { status: 500 },
    );
  }
}
