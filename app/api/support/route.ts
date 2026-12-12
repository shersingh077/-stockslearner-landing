import { NextResponse } from "next/server";
import {
  decodeSupportMessageCursor,
  encodeSupportMessageCursor,
  getClientIdFromCookie,
  getSupportSupabase,
} from "@/lib/support-server";

export const runtime = "nodejs";

const MESSAGE_PAGE_SIZE = 50;

export async function GET(request: Request) {
  try {
    const clientId = await getClientIdFromCookie();
    if (!clientId) {
      return NextResponse.json({ error: "Please login first." }, { status: 401 });
    }

    const supabase = getSupportSupabase();
    const { searchParams } = new URL(request.url);

    if (searchParams.get("mode") === "unread") {
      const { data: conversation, error: conversationError } = await supabase
        .from("support_conversations")
        .select("client_last_read_at")
        .eq("client_id", clientId)
        .maybeSingle();

      if (conversationError) {
        console.error("SUPPORT UNREAD LOOKUP ERROR:", conversationError);
        return NextResponse.json(
          { error: "Unable to check unread support messages." },
          { status: 503 },
        );
      }

      let query = supabase
        .from("chat_messages")
        .select("id", { count: "exact", head: true })
        .eq("client_id", clientId)
        .eq("sender_type", "admin");

      if (conversation?.client_last_read_at) {
        query = query.gt("created_at", conversation.client_last_read_at);
      }

      const { count, error } = await query;
      if (error) {
        console.error("SUPPORT UNREAD COUNT ERROR:", error);
        return NextResponse.json(
          { error: "Unable to check unread support messages." },
          { status: 503 },
        );
      }

      return NextResponse.json({ unreadCount: count ?? 0 });
    }

    const before = searchParams.get("before");
    const cursor = before ? decodeSupportMessageCursor(before) : null;
    if (before && !cursor) {
      return NextResponse.json({ error: "Invalid message cursor." }, { status: 400 });
    }

    let messagesQuery = supabase
      .from("chat_messages")
      .select(
        "id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type",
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

    const { data: messages, error } = await messagesQuery;

    if (error) {
      console.error("SUPPORT MESSAGE HISTORY ERROR:", error);
      return NextResponse.json(
        { error: "Unable to load your support messages." },
        { status: 503 },
      );
    }

    const newestAdminMessage = messages?.find(
      (message) => message.sender_type === "admin",
    );
    if (newestAdminMessage) {
      const { error: readError } = await supabase
        .from("support_conversations")
        .update({ client_last_read_at: newestAdminMessage.created_at })
        .eq("client_id", clientId);

      if (readError) {
        console.error("SUPPORT CLIENT READ UPDATE ERROR:", readError);
        return NextResponse.json(
          { error: "Messages loaded but read status could not be updated." },
          { status: 503 },
        );
      }
    }

    const orderedMessages = [...(messages ?? [])].reverse();
    const oldestMessage = messages?.at(-1);
    return NextResponse.json({
      messages: orderedMessages,
      hasMore: (messages?.length ?? 0) === MESSAGE_PAGE_SIZE,
      nextBefore: oldestMessage
        ? encodeSupportMessageCursor(oldestMessage)
        : null,
    });
  } catch (error) {
    console.error("SUPPORT MESSAGE HISTORY ERROR:", error);
    return NextResponse.json(
      { error: "Unable to load support messages." },
      { status: 500 },
    );
  }
}
