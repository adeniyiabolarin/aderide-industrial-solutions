import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();
    const body = await request.json();
    const replyId = Number(body.replyId);

    if (!Number.isInteger(replyId) || replyId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid WhatsApp reply record is required.",
        },
        { status: 400 }
      );
    }

    const reply = await prisma.contactMessageReply.findUnique({
      where: { id: replyId },
      select: {
        id: true,
        adminId: true,
        channel: true,
        status: true,
      },
    });

    if (!reply) {
      return NextResponse.json(
        {
          success: false,
          message: "WhatsApp reply record not found.",
        },
        { status: 404 }
      );
    }

    if (reply.adminId !== currentAdmin.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You are not authorized to update this WhatsApp reply.",
        },
        { status: 403 }
      );
    }

    if (reply.channel !== "WHATSAPP") {
      return NextResponse.json(
        {
          success: false,
          message: "This record is not a WhatsApp reply.",
        },
        { status: 400 }
      );
    }

    if (reply.status === "MANUALLY_CONFIRMED_SENT") {
      return NextResponse.json(
        {
          success: true,
          message: "WhatsApp message already confirmed as sent.",
          status: "MANUALLY_CONFIRMED_SENT",
        },
        { status: 200 }
      );
    }

    if (reply.status !== "OPENED") {
      return NextResponse.json(
        {
          success: false,
          message: "This WhatsApp reply is not available to confirm.",
        },
        { status: 400 }
      );
    }

    const updated = await prisma.contactMessageReply.update({
      where: { id: replyId },
      data: {
        status: "MANUALLY_CONFIRMED_SENT",
      },
      select: {
        id: true,
        status: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "WhatsApp message manually confirmed as sent.",
        status: updated.status,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("WHATSAPP_CONFIRM_API_ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to confirm WhatsApp delivery.",
      },
      { status: 500 }
    );
  }
}
