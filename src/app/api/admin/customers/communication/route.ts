import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { sendCustomerEmail } from "@/lib/email";

const ALLOWED_CHANNELS = [
  "EMAIL",
  "WHATSAPP",
] as const;

type CommunicationChannel =
  (typeof ALLOWED_CHANNELS)[number];

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();

    const body = await request.json();

    const customerId = Number(body.customerId);

    const channel =
      typeof body.channel === "string"
        ? body.channel.trim().toUpperCase()
        : "";

    const subject =
      typeof body.subject === "string"
        ? body.subject.trim()
        : "";

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    /*
     * Validate customer ID.
     */
    if (
      !Number.isInteger(customerId) ||
      customerId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid customer ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Validate communication channel.
     */
    if (
      !ALLOWED_CHANNELS.includes(
        channel as CommunicationChannel
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Communication channel must be EMAIL or WHATSAPP.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Validate message.
     */
    if (!message) {
      return NextResponse.json(
        {
          success: false,
          message: "Message is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (message.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Message must not exceed 5000 characters.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Email communications require a subject.
     */
    if (channel === "EMAIL" && !subject) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Subject is required for email communication.",
        },
        {
          status: 400,
        }
      );
    }

    if (subject.length > 150) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Subject must not exceed 150 characters.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Retrieve the registered customer.
     */
    const customer = await prisma.user.findUnique({
      where: {
        id: customerId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer not found.",
        },
        {
          status: 404,
        }
      );
    }

    /*
     * Customer-management communications are restricted
     * to registered USER accounts.
     */
    if (customer.role !== "USER") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Communication can only be created for registered customers.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Verify that the current administrator is assigned
     * to this customer.
     */
    const assignment =
      await prisma.customerAssignment.findFirst({
        where: {
          customerId: customer.id,
          adminId: currentAdmin.id,
          active: true,
        },
        select: {
          id: true,
        },
      });

    if (!assignment) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You are not currently assigned to this customer.",
        },
        {
          status: 403,
        }
      );
    }

    const pendingCommunication =
      await prisma.customerCommunication.create({
        data: {
          customerId: customer.id,
          adminId: currentAdmin.id,
          channel,
          subject:
            channel === "EMAIL"
              ? subject
              : subject || null,
          message,
          status: "PENDING",
        },
        select: {
          id: true,
          customerId: true,
          adminId: true,
          channel: true,
          subject: true,
          message: true,
          status: true,
          createdAt: true,
        },
      });

    let status = "PENDING";

    if (channel === "EMAIL") {
      try {
        await sendCustomerEmail({
          to: customer.email,
          subject:
            pendingCommunication.subject ||
            "Aderide Industrial Solutions Customer Update",
          message,
        });

        status = "SENT";
      } catch (error) {
        console.error(
          "CUSTOMER EMAIL DELIVERY ERROR:",
          error
        );

        status = "FAILED";
      }
    }

    const communication =
      await prisma.customerCommunication.update({
        where: {
          id: pendingCommunication.id,
        },
        data: {
          status,
        },
        select: {
          id: true,
          customerId: true,
          adminId: true,
          channel: true,
          subject: true,
          message: true,
          status: true,
          createdAt: true,
        },
      });

    if (channel === "EMAIL" && status === "FAILED") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to send email. Please verify the email provider configuration and try again.",
          communication,
        },
        {
          status: 500,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          channel === "EMAIL"
            ? "Email sent successfully."
            : "Communication has been queued successfully.",
        communication,
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error(
      "CUSTOMER COMMUNICATION API ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to create customer communication.",
      },
      {
        status: 500,
      }
    );
  }
}