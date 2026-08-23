import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

const ALLOWED_CHANNELS = [
  "EMAIL",
  "WHATSAPP",
] as const;

type CommunicationChannel =
  (typeof ALLOWED_CHANNELS)[number];

const MAX_SUBJECT_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 5000;

function errorResponse(
  message: string,
  status: number
) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
    }
  );
}

function isCommunicationChannel(
  value: string
): value is CommunicationChannel {
  return ALLOWED_CHANNELS.includes(
    value as CommunicationChannel
  );
}

function normalizeString(value: unknown) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();

    const body = await request.json();

    const customerId = Number(body.customerId);

    const channel = normalizeString(
      body.channel
    ).toUpperCase();

    const subject = normalizeString(
      body.subject
    );

    const message = normalizeString(
      body.message
    );

    /*
     * ---------------------------------------------------------
     * INPUT VALIDATION
     * ---------------------------------------------------------
     */

    if (
      !Number.isInteger(customerId) ||
      customerId <= 0
    ) {
      return errorResponse(
        "A valid customer ID is required.",
        400
      );
    }

    if (!isCommunicationChannel(channel)) {
      return errorResponse(
        "Communication channel must be EMAIL or WHATSAPP.",
        400
      );
    }

    if (!message) {
      return errorResponse(
        "Message is required.",
        400
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return errorResponse(
        `Message must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
        400
      );
    }

    if (channel === "EMAIL" && !subject) {
      return errorResponse(
        "Subject is required for email communication.",
        400
      );
    }

    if (subject.length > MAX_SUBJECT_LENGTH) {
      return errorResponse(
        `Subject must not exceed ${MAX_SUBJECT_LENGTH} characters.`,
        400
      );
    }

    /*
     * ---------------------------------------------------------
     * CUSTOMER VALIDATION
     * ---------------------------------------------------------
     */

    const customer = await prisma.user.findUnique({
      where: {
        id: customerId,
      },
      select: {
        id: true,
        role: true,
      },
    });

    if (!customer) {
      return errorResponse(
        "Customer not found.",
        404
      );
    }

    if (customer.role !== "USER") {
      return errorResponse(
        "Communication can only be created for registered customers.",
        400
      );
    }

    /*
     * ---------------------------------------------------------
     * CUSTOMER ASSIGNMENT AUTHORIZATION
     * ---------------------------------------------------------
     *
     * The administrator must currently be assigned to this
     * customer before a communication can be created.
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
      return errorResponse(
        "You are not currently assigned to this customer.",
        403
      );
    }

    /*
     * ---------------------------------------------------------
     * CREATE COMMUNICATION RECORD
     * ---------------------------------------------------------
     *
     * The communication is initially stored as PENDING.
     *
     * The actual EMAIL or WHATSAPP delivery mechanism will be
     * handled separately. This keeps the customer-management
     * database workflow independent from external providers.
     */

    const communication =
      await prisma.customerCommunication.create({
        data: {
          customerId: customer.id,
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
          channel: true,
          subject: true,
          message: true,
          status: true,
          createdAt: true,
        },
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "Communication has been queued successfully.",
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

    return errorResponse(
      "Unable to create customer communication.",
      500
    );
  }
}