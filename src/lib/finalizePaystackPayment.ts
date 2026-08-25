/**
 * SHARED SERVER-ONLY PAYSTACK PAYMENT FINALIZER
 * =============================================
 *
 * BOTH the authenticated browser verification endpoint
 * (/api/paystack/verify) AND the HMAC-authenticated Paystack
 * webhook (/api/paystack/webhook) MUST use this single
 * implementation so inventory can NEVER be finalized through
 * two divergent code paths.
 *
 * Preserved guarantees:
 * - reference must be non-empty
 * - PAYSTACK_SECRET_KEY must exist
 * - order located by paymentReference
 * - optional authenticated-owner enforcement (browser only)
 * - Paid fast-path is idempotent and does NOT touch inventory
 * - independent Paystack Verify Transaction API call
 * - encodeURIComponent(reference)
 * - Paystack HTTP response must succeed
 * - outer result.status === true
 * - result.data exists
 * - data.status === "success"
 * - data.reference exactly matches
 * - data.currency === "NGN"
 * - Paystack amount is a positive safe integer in KOBO
 * - order.totalPrice * 100 is a positive safe integer
 * - exact KOBO integer comparison (never divided by 100)
 * - Paystack customer email matches order email case-insensitively
 * - atomic Pending → ProcessingPayment claim via updateMany
 * - persisted DATABASE orderitems loaded (never browser cart data)
 * - persisted productId/quantity/price strictly validated
 * - duplicate persisted productIds rejected
 * - persisted order total recalculated safely and reconciled
 *   against order.totalPrice
 * - guarded product stock updateMany with stock >= quantity
 * - affected-row count must equal 1
 * - order marked Paid ONLY after every decrement succeeds
 * - any failure rolls the ENTIRE transaction back
 */

import { prisma } from "@/lib/prisma";

type OrderRecord = NonNullable<
  Awaited<ReturnType<typeof prisma.order.findFirst>>
>;

export type FinalizePaymentSuccess = {
  ok: true;
  order: OrderRecord;
  alreadyFinalized: boolean;
};

export type FinalizePaymentFailure = {
  ok: false;
  httpStatus: number;
  message: string;
};

export type FinalizePaymentResult =
  | FinalizePaymentSuccess
  | FinalizePaymentFailure;

interface FinalizePaymentOptions {
  /**
   * Payment reference to finalize.
   */
  reference: string;

  /**
   * When provided (browser verification), the order email must
   * match this authenticated session email case-insensitively.
   * The webhook OMITS this because its authentication is the
   * verified Paystack HMAC signature — the finalizer still
   * independently verifies everything with Paystack itself.
   */
  requireOwnerEmail?: string;
}

function failure(
  httpStatus: number,
  message: string
): FinalizePaymentFailure {
  return {
    ok: false,
    httpStatus,
    message,
  };
}

export async function finalizePaystackPayment(
  options: FinalizePaymentOptions
): Promise<FinalizePaymentResult> {
  // =====================================
  // STEP 1 - VALIDATE THE REFERENCE
  // =====================================

  const reference =
    typeof options.reference === "string"
      ? options.reference.trim()
      : "";

  if (reference.length === 0) {
    return failure(400, "Reference is required.");
  }

  // =====================================
  // STEP 2 - LOCATE THE ORDER
  // =====================================

  const order =
    await prisma.order.findFirst({
      where: {
        paymentReference: reference,
      },
    });

  if (!order) {
    return failure(404, "Order not found.");
  }

  // =====================================
  // STEP 3 - OPTIONAL OWNER ENFORCEMENT
  // =====================================
  // Browser verification only. Another customer's
  // order is never exposed.

  if (options.requireOwnerEmail !== undefined) {
    if (
      typeof order.email !== "string" ||
      order.email.trim().toLowerCase() !==
        options.requireOwnerEmail
          .trim()
          .toLowerCase()
    ) {
      return failure(
        403,
        "You are not allowed to access this order."
      );
    }
  }

  // =====================================
  // STEP 4 - ALREADY PAID (IDEMPOTENT FAST PATH)
  // =====================================
  // A repeated verification/webhook delivery for an
  // already-finalized payment returns success WITHOUT
  // touching stock, creating orders, or creating items.

  if (order.status === "Paid") {
    return {
      ok: true,
      order,
      alreadyFinalized: true,
    };
  }

  // =====================================
  // STEP 5 - INDEPENDENT PAYSTACK VERIFICATION
  // =====================================
  // Nothing supplied by the caller (browser or webhook
  // payload) is trusted as proof of payment. The
  // transaction is verified directly with Paystack
  // BEFORE any database or inventory state change.

  if (!process.env.PAYSTACK_SECRET_KEY) {
    return failure(
      500,
      "Payment verification is not configured. Please contact support."
    );
  }

  const paystackResponse = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    }
  );

  const result =
    await paystackResponse
      .json()
      .catch(() => null);

  if (
    !paystackResponse.ok ||
    !result ||
    result.status !== true
  ) {
    return failure(
      400,
      "Payment verification failed."
    );
  }

  const data = result.data;

  if (!data || typeof data !== "object") {
    return failure(
      400,
      "Payment verification failed."
    );
  }

  // Transaction status.
  if (data.status !== "success") {
    return failure(
      400,
      "Payment was not successful."
    );
  }

  // Reference must exactly match the requested/order reference.
  if (data.reference !== reference) {
    return failure(
      400,
      "Payment reference mismatch."
    );
  }

  // Currency must be NGN.
  if (data.currency !== "NGN") {
    return failure(
      400,
      "Unexpected payment currency."
    );
  }

  // Amount: compare KOBO integers directly.
  // Never divide by 100 into floating point.
  const paidAmountKobo = data.amount;

  if (
    typeof paidAmountKobo !== "number" ||
    !Number.isSafeInteger(paidAmountKobo) ||
    paidAmountKobo <= 0
  ) {
    return failure(
      400,
      "Invalid payment amount reported."
    );
  }

  const expectedAmountKobo =
    order.totalPrice * 100;

  if (
    !Number.isSafeInteger(expectedAmountKobo) ||
    expectedAmountKobo <= 0
  ) {
    return failure(
      400,
      "Unable to determine the expected payment amount."
    );
  }

  if (paidAmountKobo !== expectedAmountKobo) {
    return failure(
      400,
      "Payment amount mismatch."
    );
  }

  // Customer email on the verified transaction
  // must match the order email case-insensitively.
  const paystackCustomerEmail =
    data.customer?.email;

  if (
    typeof paystackCustomerEmail !== "string" ||
    paystackCustomerEmail.trim().toLowerCase() !==
      order.email.trim().toLowerCase()
  ) {
    return failure(
      400,
      "Payment customer does not match this order."
    );
  }

  // =====================================
  // STEP 6 - IDEMPOTENT ATOMIC FINALIZATION
  // =====================================
  // Pending → ProcessingPayment claim, persisted-item
  // validation, guarded inventory decrement, then Paid —
  // all inside ONE transaction. Any failure rolls back
  // completely: the claim reverts to Pending, no partial
  // stock changes survive, and stock can never be
  // decremented twice for one payment.

  let alreadyFinalized = false;

  try {
    const finalizedOrder =
      await prisma.$transaction(
        async (tx) => {
          // A. Atomically claim the unpaid order.
          // Only ONE concurrent request can win this claim.
          const claim =
            await tx.order.updateMany({
              where: {
                id: order.id,
                status: "Pending",
              },
              data: {
                status: "ProcessingPayment",
              },
            });

          if (claim.count === 0) {
            // This request did not obtain the claim.
            // Read current state inside the transaction.
            const currentOrder =
              await tx.order.findUnique({
                where: {
                  id: order.id,
                },
              });

            if (
              currentOrder?.status === "Paid"
            ) {
              // Already finalized by a concurrent
              // request — safe no-op for inventory.
              alreadyFinalized = true;

              return currentOrder;
            }

            // Not Paid and not claimable (e.g. another
            // request holds ProcessingPayment).
            // Fail safely without touching inventory.
            throw new Error(
              "ORDER_FINALIZATION_CONFLICT"
            );
          }

          // B. Load persisted orderitems from the DATABASE.
          // Browser cart items are never used here.
          const persistedItems =
            await tx.orderitem.findMany({
              where: {
                orderId: order.id,
              },
            });

          if (persistedItems.length === 0) {
            throw new Error(
              "ORDER_ITEMS_MISSING"
            );
          }

          // B2. Validate every persisted orderitem
          // BEFORE any inventory mutation. Database
          // values are never coerced with Number(...).
          const seenPersistedProductIds =
            new Set<number>();

          let recalculatedOrderTotal = 0;

          for (const item of persistedItems) {
            const {
              productId,
              quantity,
              price,
            } = item;

            if (
              typeof productId !== "number" ||
              !Number.isInteger(productId) ||
              !Number.isSafeInteger(productId) ||
              productId <= 0
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }

            if (
              typeof quantity !== "number" ||
              !Number.isInteger(quantity) ||
              !Number.isSafeInteger(quantity) ||
              quantity <= 0
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }

            if (
              typeof price !== "number" ||
              !Number.isInteger(price) ||
              !Number.isSafeInteger(price) ||
              price <= 0
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }

            // Reject duplicate persisted product IDs.
            // Manual review is safer than merging rows.
            if (
              seenPersistedProductIds.has(
                productId
              )
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }

            seenPersistedProductIds.add(
              productId
            );

            // Preserve safe-integer bounds for each
            // multiplication and the running total.
            const lineTotal =
              price * quantity;

            if (
              !Number.isSafeInteger(lineTotal)
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }

            recalculatedOrderTotal +=
              lineTotal;

            if (
              !Number.isSafeInteger(
                recalculatedOrderTotal
              )
            ) {
              throw new Error(
                "ORDER_DATA_INVALID"
              );
            }
          }

          if (
            !Number.isSafeInteger(
              recalculatedOrderTotal
            ) ||
            recalculatedOrderTotal <= 0
          ) {
            throw new Error(
              "ORDER_DATA_INVALID"
            );
          }

          // Paystack verified amount = order.totalPrice
          // = sum of persisted orderitem.price × quantity.
          if (
            recalculatedOrderTotal !==
            order.totalPrice
          ) {
            throw new Error(
              "ORDER_DATA_INVALID"
            );
          }

          // C. Guarded atomic stock decrement per item.
          for (const item of persistedItems) {
            const updatedProduct =
              await tx.product.updateMany({
                where: {
                  id: item.productId,
                  stock: {
                    gte: item.quantity,
                  },
                },
                data: {
                  stock: {
                    decrement: item.quantity,
                  },
                },
              });

            if (updatedProduct.count !== 1) {
              // Insufficient stock or product missing.
              // Throw so the ENTIRE transaction rolls back:
              // earlier decrements AND the claim revert.
              throw new Error(
                "INSUFFICIENT_STOCK"
              );
            }
          }

          // D. Mark Paid ONLY after every decrement succeeded.
          const paidOrder =
            await tx.order.update({
              where: {
                id: order.id,
              },
              data: {
                status: "Paid",
              },
            });

          return paidOrder;
        },
        {
          timeout: 20000, // 20 seconds
        }
      );

    return {
      ok: true,
      order: finalizedOrder,
      alreadyFinalized,
    };
  } catch (txError) {
    if (
      txError instanceof Error &&
      txError.message === "INSUFFICIENT_STOCK"
    ) {
      // Payment confirmed but inventory unavailable.
      // No oversell, no partial decrement, not marked Paid.
      return failure(
        409,
        "Your payment was received but the items are currently unavailable. This payment requires manual review by support."
      );
    }

    if (
      txError instanceof Error &&
      txError.message ===
        "ORDER_DATA_INVALID"
    ) {
      return failure(
        409,
        "This order requires manual review before payment can be finalized."
      );
    }

    if (
      txError instanceof Error &&
      (txError.message ===
        "ORDER_FINALIZATION_CONFLICT" ||
        txError.message ===
          "ORDER_ITEMS_MISSING")
    ) {
      return failure(
        409,
        "Unable to finalize this payment right now. Please refresh shortly or contact support."
      );
    }

    // Unexpected errors propagate to the caller route,
    // which maps them to a safe generic 500 response.
    throw txError;
  }
}