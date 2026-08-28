import { NextRequest, NextResponse } from "next/server";
import { PaymentVerificationSource } from "@prisma/client";

import crypto from "crypto";

import { finalizePaystackPayment } from "@/lib/finalizePaystackPayment";

/**
 * PAYSTACK WEBHOOK ENDPOINT
 * =========================
 * POST only. Authentication is the verified Paystack
 * HMAC SHA512 signature over the EXACT raw request body —
 * no NextAuth session is required here.
 *
 * Security ordering (critical):
 *   1. Read the RAW body via request.text() FIRST.
 *   2. Verify x-paystack-signature BEFORE parsing JSON.
 *   3. Only then parse and process the event.
 *
 * Even after a valid signature, the shared finalizer STILL
 * independently verifies the transaction through Paystack's
 * Verify Transaction API before any order/inventory change.
 * The webhook event payload itself is never trusted as sole
 * proof of payment.
 */

export async function POST(request: NextRequest) {
  try {
    // =====================================
    // STEP 1 - READ RAW BODY FIRST
    // =====================================
    // request.text() MUST be used before any JSON
    // parsing so the HMAC covers the exact bytes
    // Paystack signed.

    const rawBody = await request.text();

    // =====================================
    // STEP 2 - REQUIRE SECRET KEY
    // =====================================

    const secret = process.env.PAYSTACK_SECRET_KEY;

    if (!secret) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Webhook is not configured. Please contact support.",
        },
        {
          status: 500,
        }
      );
    }

    // =====================================
    // STEP 3 - VERIFY HMAC SHA512 SIGNATURE
    // =====================================
    // Missing or invalid signatures never process
    // payment and never mutate the database. The
    // expected signature or secret is never exposed.

    const signature =
      request.headers.get(
        "x-paystack-signature"
      );

    if (
      typeof signature !== "string" ||
      signature.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid webhook signature.",
        },
        {
          status: 401,
        }
      );
    }

    const computedSignature = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex");

    const signatureBuffer = Buffer.from(
      signature,
      "utf8"
    );

    const computedBuffer = Buffer.from(
      computedSignature,
      "utf8"
    );

    // timingSafeEqual requires equal buffer lengths;
    // validate length first to avoid throwing.
    if (
      signatureBuffer.length !==
        computedBuffer.length ||
      !crypto.timingSafeEqual(
        signatureBuffer,
        computedBuffer
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid webhook signature.",
        },
        {
          status: 401,
        }
      );
    }

    // =====================================
    // STEP 4 - PARSE JSON AFTER VERIFICATION
    // =====================================

    let event: unknown;

    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            "Malformed webhook payload.",
        },
        {
          status: 400,
        }
      );
    }

    const eventType = (
      event as { event?: unknown } | null
    )?.event;

    // =====================================
    // STEP 5 - ACKNOWLEDGE OTHER EVENTS SAFELY
    // =====================================
    // Only charge.success may trigger finalization.
    // Every other event type is acknowledged with
    // HTTP 200 and performs NO payment mutation.

    if (eventType !== "charge.success") {
      return NextResponse.json(
        {
          success: true,
          message: "Event acknowledged.",
        },
        {
          status: 200,
        }
      );
    }

    // =====================================
    // STEP 6 - VALIDATE EVENT REFERENCE
    // =====================================

    const eventData = (
      event as {
        data?: { reference?: unknown };
      } | null
    )?.data;

    const reference = eventData?.reference;

    if (
      typeof reference !== "string" ||
      reference.trim().length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Webhook reference is missing.",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================
    // STEP 7 - SHARED FINALIZATION
    // =====================================
    // The SAME idempotent finalizer used by browser
    // verification runs here. It independently calls
    // Paystack's Verify Transaction API and re-checks
    // status, exact reference, NGN currency, kobo
    // amount, and customer email before the atomic
    // Pending → Paid inventory finalization.
    //
    // Repeated charge.success deliveries for an
    // already-Paid order hit the Paid fast-path and
    // return success WITHOUT decrementing stock again,
    // creating another order, or creating another item.
    //
    // Any non-200 response lets Paystack retry this
    // webhook; idempotency makes retries safe.

    const result =
      await finalizePaystackPayment({
        reference,
        source: PaymentVerificationSource.WEBHOOK,
      });

    if (!result.ok) {
      if (result.acknowledgeWebhook) {
        return NextResponse.json(
          {
            success: true,
            message:
              "Payment recorded for manual review.",
          },
          {
            status: 200,
          }
        );
      }

      return NextResponse.json(
        {
          success: false,
          message: result.message,
        },
        {
          status: result.httpStatus,
        }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: result.alreadyFinalized
          ? "Payment already finalized."
          : "Payment processed successfully.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(error);

    // Non-200 so Paystack can retry delivery.
    // No internal exception details are exposed.
    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process webhook.",
      },
      {
        status: 500,
      }
    );
  }
}
