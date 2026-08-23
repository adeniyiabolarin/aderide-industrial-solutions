import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { sendCustomerEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();
    const body = await request.json();

    const contactId = Number(body.contactId);
    const subject =
      typeof body.subject === "string"
        ? body.subject.trim()
        : "";
    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    if (!Number.isInteger(contactId) || contactId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid contact message is required.",
        },
        { status: 400 }
      );
    }

    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "A message is required.",
        },
        { status: 400 }
      );
    }

    if (message.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          message: "Message must not exceed 5000 characters.",
        },
        { status: 400 }
      );
    }

    const contact = await prisma.contactmessage.findUnique({
      where: { id: contactId },
      select: {
        id: true,
        email: true,
        subject: true,
        name: true,
      },
    });

    if (!contact) {
      return NextResponse.json(
        {
          success: false,
          message: "Visitor message not found.",
        },
        { status: 404 }
      );
    }

    if (!contact.email) {
      return NextResponse.json(
        {
          success: false,
          message: "This visitor contact does not have a valid email address.",
        },
        { status: 400 }
      );
    }

    const pendingReply = await prisma.contactMessageReply.create({
      data: {
        contactMessageId: contact.id,
        adminId: currentAdmin.id,
        channel: "EMAIL",
        subject: subject || `Re: ${contact.subject}`,
        message,
        status: "PENDING",
      },
      select: {
        id: true,
        contactMessageId: true,
        adminId: true,
        channel: true,
        subject: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });

    let status = "PENDING";

    try {
      await sendCustomerEmail({
        to: contact.email,
        subject: pendingReply.subject || `Re: ${contact.subject}`,
        message,
      });
      status = "SENT";
    } catch (error) {
      console.error("CONTACT EMAIL DELIVERY ERROR:", error);
      status = "FAILED";
    }

    const reply = await prisma.contactMessageReply.update({
      where: {
        id: pendingReply.id,
      },
      data: {
        status,
      },
      select: {
        id: true,
        contactMessageId: true,
        adminId: true,
        channel: true,
        subject: true,
        message: true,
        status: true,
        createdAt: true,
      },
    });

    if (status === "FAILED") {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to send email. Please verify the email provider configuration and try again.",
          reply,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Reply sent successfully.",
        reply,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("CONTACT REPLY API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to send the email reply.",
      },
      { status: 500 }
    );
  }
}
