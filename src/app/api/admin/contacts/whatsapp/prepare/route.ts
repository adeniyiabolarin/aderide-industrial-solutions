import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

function normalizeWhatsAppNumber(input: string): { normalized?: string; error?: string } {
  let value = (input ?? "").trim();

  if (!value) {
    return { error: "A WhatsApp number is required." };
  }

  if (/[A-Za-z]/.test(value)) {
    return { error: "Phone number must not contain letters." };
  }

  value = value.replace(/[+\s\-().]/g, "");

  if (value.startsWith("00")) {
    value = value.slice(2);
  }

  if (!/^\d+$/.test(value)) {
    return { error: "Phone number contains invalid characters." };
  }

  if (value.startsWith("0") && value.length === 11) {
    value = `234${value.slice(1)}`;
  }

  value = value.replace(/^\+/, "");

  if (value.length < 7 || value.length > 15) {
    return { error: "Phone number length is invalid after normalization." };
  }

  return { normalized: value };
}

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();
    const body = await request.json();

    const contactId = Number(body.contactId);
    const recipientNumber = typeof body.recipientNumber === "string" ? body.recipientNumber.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!Number.isInteger(contactId) || contactId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid contact message is required.",
        },
        { status: 400 }
      );
    }

    if (!recipientNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "A WhatsApp number is required.",
        },
        { status: 400 }
      );
    }

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "A WhatsApp message is required.",
        },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        {
          success: false,
          message: "Message must not exceed 2000 characters.",
        },
        { status: 400 }
      );
    }

    const { normalized, error } = normalizeWhatsAppNumber(recipientNumber);
    if (error || !normalized) {
      return NextResponse.json(
        {
          success: false,
          message: error ?? "Invalid WhatsApp number.",
        },
        { status: 400 }
      );
    }

    const contact = await prisma.contactmessage.findUnique({
      where: { id: contactId },
      select: { id: true },
    });

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          message: "Visitor contact not found.",
        },
        { status: 404 }
      );
    }

    const windowStart = new Date(Date.now() - 10 * 60 * 1000);

    const existingReply = await prisma.contactMessageReply.findFirst({
      where: {
        contactMessageId: contactId,
        adminId: currentAdmin.id,
        channel: "WHATSAPP",
        recipientNumber: normalized,
        message,
        status: "OPENED",
        createdAt: {
          gte: windowStart,
        },
      },
      select: { id: true },
    });

    if (existingReply) {
      return NextResponse.json(
        {
          success: true,
          replyId: existingReply.id,
          normalizedNumber: normalized,
          status: "OPENED",
        },
        { status: 200 }
      );
    }

    const reply = await prisma.contactMessageReply.create({
      data: {
        contactMessageId: contactId,
        adminId: currentAdmin.id,
        channel: "WHATSAPP",
        subject: null,
        recipientNumber: normalized,
        message,
        status: "OPENED",
      },
      select: {
        id: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        replyId: reply.id,
        normalizedNumber: normalized,
        status: "OPENED",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("WHATSAPP_PREPARE_API_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to prepare WhatsApp reply.",
      },
      { status: 500 }
    );
  }
}
