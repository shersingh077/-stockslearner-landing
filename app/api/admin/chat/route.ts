import { NextResponse } from "next/server";
import {
  getSupportSupabase,
  requireAdminSession,
} from "@/lib/support-server";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json(
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const supabase = getSupportSupabase();

    const { searchParams } = new URL(request.url);
    const clientId = searchParams.get("client_id");

    if (!clientId) {
      const { data, error } = await supabase
        .from("clients")
        .select(
          "id, full_name, mobile, email, city"
        )
        .order("created_at", {
          ascending: false,
        });

      if (error) {
        return NextResponse.json(
          { error: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        clients: data || [],
      });
    }

    const { data, error } = await supabase
      .from("chat_messages")
      .select(`
        id,
        client_id,
        sender_type,
        message,
        created_at,
        attachment_url,
        attachment_name,
        payment_utr,
        message_type
      `)
      .eq("client_id", clientId)
      .order("created_at", {
        ascending: true,
      });

    if (error) {
      console.error(
        "ADMIN CHAT GET ERROR:",
        error
      );

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      messages: data || [],
    });
  } catch (error) {
    console.error(
      "ADMIN CHAT ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load admin chat.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json(
        { error: "Admin login required." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const clientId = String(
      body?.client_id || ""
    ).trim();

    const message = String(
      body?.message || ""
    ).trim();

    if (!clientId || !message) {
      return NextResponse.json(
        {
          error:
            "Client and message are required.",
        },
        { status: 400 }
      );
    }

    if (message.length > 4000) {
      return NextResponse.json(
        { error: "Message must be 4,000 characters or fewer." },
        { status: 400 }
      );
    }

    const supabase = getSupportSupabase();

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        client_id: clientId,
        sender_type: "admin",
        message,
        message_type: "text",
      })
      .select(`
        id,
        client_id,
        sender_type,
        message,
        created_at,
        attachment_url,
        attachment_name,
        payment_utr,
        message_type
      `)
      .single();

    if (error) {
      console.error(
        "ADMIN CHAT POST ERROR:",
        error
      );

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: data,
    });
  } catch (error) {
    console.error(
      "ADMIN CHAT POST ERROR:",
      error
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to send message.",
      },
      { status: 500 }
    );
  }
}
