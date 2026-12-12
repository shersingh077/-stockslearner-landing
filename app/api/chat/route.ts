import { NextResponse } from "next/server";
import crypto from "node:crypto";
import {
  CHAT_IMAGE_BUCKET,
  MAX_CHAT_IMAGE_SIZE,
  hasValidImageSignature,
  isChatImageType,
} from "@/lib/chat-upload";
import {
  consumeSupportRateLimit,
  getClientIdFromCookie,
  getSupportSupabase,
  notifySupportTelegram,
} from "@/lib/support-server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const clientId = await getClientIdFromCookie();

    if (!clientId) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const supabase = getSupportSupabase();

    const { data, error } = await supabase
      .from("chat_messages")
      .select(
        "id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type"
      )
      .eq("client_id", clientId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("CHAT GET ERROR:", error);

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
    console.error("CHAT GET ERROR:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load chat.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const clientId = await getClientIdFromCookie();

    if (!clientId) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const contentType = request.headers.get("content-type") || "";

    let message = "";
    let paymentUtr = "";
    let attachmentUrl: string | null = null;
    let attachmentName: string | null = null;
    let messageType = "text";
    let enquiryType = "general";
    let clientRequestId: string | null = null;

    const supabase = getSupportSupabase();
    const withinRateLimit = await consumeSupportRateLimit(supabase, clientId);
    if (!withinRateLimit) {
      return NextResponse.json(
        { error: "You have sent several messages. Please wait a minute and try again." },
        { status: 429, headers: { "Retry-After": "60" } }
      );
    }

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      message = String(
        formData.get("message") || ""
      ).trim();

      paymentUtr = String(
        formData.get("payment_utr") || ""
      ).trim();

      const file = formData.get("screenshot");

      if (file instanceof File && file.size > 0) {
        if (!isChatImageType(file.type)) {
          return NextResponse.json(
            {
              error:
                "Only JPG, PNG and WEBP screenshots are allowed.",
            },
            { status: 400 }
          );
        }

        if (file.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            {
              error:
                "Screenshot size must be less than 5 MB.",
            },
            { status: 400 }
          );
        }

        const extension =
          file.type === "image/png"
            ? "png"
            : file.type === "image/webp"
            ? "webp"
            : "jpg";

        const fileName = `${clientId}/${crypto.randomUUID()}.${extension}`;

        const fileBuffer = Buffer.from(
          await file.arrayBuffer()
        );

        const { error: uploadError } =
          await supabase.storage
            .from(CHAT_IMAGE_BUCKET)
            .upload(fileName, fileBuffer, {
              contentType: file.type,
              upsert: false,
            });

        if (uploadError) {
          console.error(
            "SCREENSHOT UPLOAD ERROR:",
            uploadError
          );

          return NextResponse.json(
            {
              error:
                "Screenshot upload failed: " +
                uploadError.message,
            },
            { status: 500 }
          );
        }

        attachmentUrl = fileName;
        attachmentName = file.name;
        messageType = "payment";
      }

      if (
        attachmentUrl &&
        !attachmentName
      ) {
        attachmentName = "Image attachment";
      }
    } else {
      const body = await request.json();

      message = String(
        body?.message || ""
      ).trim();

      paymentUtr = String(
        body?.payment_utr || ""
      ).trim();

      const attachmentPath = String(
        body?.attachment_path || ""
      ).trim();
      const requestedId = String(body?.client_request_id || "").trim();

      if (requestedId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedId)) {
        return NextResponse.json(
          { error: "The message request ID is invalid. Please retry." },
          { status: 400 }
        );
      }

      clientRequestId = requestedId || null;

      if (attachmentPath) {
        if (
          attachmentPath.includes("..") ||
          attachmentPath.includes("\\") ||
          !attachmentPath.startsWith(`${clientId}/`)
        ) {
          return NextResponse.json(
            { error: "Invalid photo attachment." },
            { status: 400 }
          );
        }

        const { data: fileInfo, error: fileInfoError } = await supabase.storage
          .from(CHAT_IMAGE_BUCKET)
          .info(attachmentPath);

        const fileType = fileInfo?.contentType || "";

        if (
          fileInfoError ||
          !fileInfo ||
          !isChatImageType(fileType) ||
          typeof fileInfo.size !== "number" ||
          !Number.isSafeInteger(fileInfo.size) ||
          fileInfo.size > MAX_CHAT_IMAGE_SIZE ||
          fileInfo.size < 1
        ) {
          return NextResponse.json(
            { error: "The uploaded image is missing or exceeds the 10 MB limit." },
            { status: 400 }
          );
        }

        const { data: uploadedImage, error: imageReadError } = await supabase.storage
          .from(CHAT_IMAGE_BUCKET)
          .download(attachmentPath);

        if (imageReadError || !uploadedImage) {
          console.error("CHAT IMAGE VALIDATION READ ERROR:", imageReadError);
          return NextResponse.json(
            { error: "Unable to validate the uploaded image. Please try again." },
            { status: 503 }
          );
        }

        const imageBytes = new Uint8Array(
          await uploadedImage.slice(0, 12).arrayBuffer()
        );

        if (!hasValidImageSignature(fileType, imageBytes)) {
          const { error: cleanupError } = await supabase.storage
            .from(CHAT_IMAGE_BUCKET)
            .remove([attachmentPath]);

          if (cleanupError) {
            console.error("INVALID CHAT IMAGE CLEANUP ERROR:", cleanupError);
          }

          return NextResponse.json(
            { error: "The uploaded file is not a valid JPG, PNG or WEBP image." },
            { status: 400 }
          );
        }

        attachmentUrl = attachmentPath;
        attachmentName = String(body?.attachment_name || "Image attachment")
          .replace(/[\u0000-\u001f\u007f]/g, "")
          .trim()
          .slice(0, 255);
      }
    }

    if (!message && !paymentUtr && !attachmentUrl) {
      return NextResponse.json(
        {
          error:
            "Message, UTR or screenshot is required.",
        },
        { status: 400 }
      );
    }

    if (message.length > 4000 || paymentUtr.length > 120) {
      return NextResponse.json(
        { error: "Message must be 4,000 characters or fewer and UTR 120 or fewer." },
        { status: 400 }
      );
    }

    if (paymentUtr || (attachmentUrl && contentType.includes("multipart/form-data"))) {
      messageType = "payment";
    }

    if (
      message.toLowerCase().includes("investment") ||
      message.includes("Investment Plan") ||
      message.includes("₹25,000") ||
      message.includes("₹50,000") ||
      message.includes("₹1,00,000") ||
      message.includes("₹2,00,000") ||
      message.includes("₹3,00,000") ||
      message.includes("₹5,00,000")
    ) {
      enquiryType = "investment";
    }

    const finalMessage =
      message ||
      (paymentUtr ? "Payment details submitted." : "Image attached.");

    const { data, error } = await supabase
      .from("chat_messages")
      .insert({
        client_id: clientId,
        sender_type: "client",
        message: finalMessage,
        attachment_url: attachmentUrl,
        attachment_name: attachmentName,
        payment_utr: paymentUtr || null,
        message_type: messageType,
        enquiry_type: enquiryType,
        ...(clientRequestId ? { client_request_id: clientRequestId } : {}),
      })
      .select(
        "id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type"
      )
      .single();

    if (error) {
      if (error.code === "23505" && clientRequestId) {
        const { data: existingMessage, error: duplicateLookupError } = await supabase
          .from("chat_messages")
          .select(
            "id, sender_type, message, created_at, attachment_url, attachment_name, payment_utr, message_type, enquiry_type"
          )
          .eq("client_id", clientId)
          .eq("client_request_id", clientRequestId)
          .maybeSingle();

        if (!duplicateLookupError && existingMessage) {
          if (attachmentUrl && attachmentUrl !== existingMessage.attachment_url) {
            const { error: cleanupError } = await supabase.storage
              .from(CHAT_IMAGE_BUCKET)
              .remove([attachmentUrl]);
            if (cleanupError) {
              console.error("DUPLICATE CHAT UPLOAD CLEANUP ERROR:", cleanupError);
            }
          }

          return NextResponse.json({
            success: true,
            duplicate: true,
            message: existingMessage,
          });
        }

        if (duplicateLookupError) {
          console.error("CHAT DUPLICATE LOOKUP ERROR:", duplicateLookupError);
        }
      }

      console.error("CHAT POST ERROR:", error);

      if (attachmentUrl && !contentType.includes("multipart/form-data")) {
        const { error: cleanupError } = await supabase.storage
          .from(CHAT_IMAGE_BUCKET)
          .remove([attachmentUrl]);

        if (cleanupError) {
          console.error("CHAT UPLOAD CLEANUP ERROR:", cleanupError);
        }
      }

      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    const notificationStatus = await notifySupportTelegram(
      clientId,
      finalMessage,
    );
    if (notificationStatus === "failed") {
      console.error("SUPPORT MESSAGE SAVED WITHOUT TELEGRAM NOTIFICATION.");
    }

    return NextResponse.json({
      success: true,
      message: data,
    });
  } catch (error) {
    console.error("CHAT POST ERROR:", error);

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
