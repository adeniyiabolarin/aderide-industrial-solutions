import { NextRequest, NextResponse } from "next/server";
import { PaymentVerificationSource } from "@prisma/client";

import { auth } from "@/auth";
import { finalizePaystackPayment } from "@/lib/finalizePaystackPayment";

/**
 * BROWSER PAYMENT VERIFICATION ENDPOINT
 * =====================================
 * Thin authenticated wrapper around the SHARED payment
 * finalizer. The finalization implementation lives ONLY in
 * src/lib/finalizePaystackPayment.ts and is shared with the
 * Paystack webhook so inventory can never be finalized
 * through two divergent implementations.
 */

export async function GET(request: NextRequest) {
  try {
    // =====================================
    // STEP 1 - AUTHENTICATE THE USER
    // =====================================
    // Browser verification requires an authenticated
    // session. A later Paystack webhook uses its own
    // HMAC authentication instead.

    const session = await auth();

    const sessionEmail = session?.user?.email;

    if (!sessionEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first.",
        },
        {
          status: 401,
        }
      );
    }

    // =====================================
    // STEP 2 - VALIDATE THE REFERENCE
    // =====================================

    const rawReference =
      request.nextUrl.searchParams.get(
        "reference"
      );

    if (
      typeof rawReference !== "string" ||
      rawReference.trim().length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Reference is required.",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================
    // STEP 3 - SHARED FINALIZATION
    // =====================================
    // The shared finalizer enforces order ownership
    // against the authenticated email (403 for a
    // different owner), independently verifies the
    // transaction with Paystack, and performs the
    // idempotent atomic Pending → Paid finalization.

    const result =
      await finalizePaystackPayment({
        reference: rawReference,
        source: PaymentVerificationSource.CALLBACK,
        requireOwnerEmail: sessionEmail,
      });

    if (!result.ok) {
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

    return NextResponse.json({
      success: true,
      message: result.alreadyFinalized
        ? "Payment already verified."
        : "Payment verified successfully.",
      order: result.order,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to verify payment.",
      },
      {
        status: 500,
      }
    );
  }
}
