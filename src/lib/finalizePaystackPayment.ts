import { PaymentReceiptStatus, PaymentVerificationSource, Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";

type OrderRecord = NonNullable<Awaited<ReturnType<typeof prisma.order.findFirst>>>;

export type FinalizePaymentSuccess = {
  ok: true;
  order: OrderRecord;
  alreadyFinalized: boolean;
};

export type FinalizePaymentFailure = {
  ok: false;
  httpStatus: number;
  message: string;
  acknowledgeWebhook?: boolean;
};

export type FinalizePaymentResult = FinalizePaymentSuccess | FinalizePaymentFailure;

interface FinalizePaymentOptions {
  reference: string;
  source: PaymentVerificationSource;
  requireOwnerEmail?: string;
}

const FINALIZED_ORDER_STATUSES = new Set(["Paid", "Processing", "Shipped", "Delivered"]);
const MAX_UNSIGNED_BIGINT = BigInt("18446744073709551615");

function failure(
  httpStatus: number,
  message: string,
  acknowledgeWebhook = false
): FinalizePaymentFailure {
  return { ok: false, httpStatus, message, ...(acknowledgeWebhook ? { acknowledgeWebhook: true } : {}) };
}

function normalizeTransactionId(value: unknown): string | null {
  let normalized: string;

  if (typeof value === "number") {
    if (!Number.isSafeInteger(value) || value <= 0) return null;
    normalized = String(value);
  } else if (typeof value === "string" && /^[0-9]{1,20}$/.test(value)) {
    normalized = value.replace(/^0+(?=\d)/, "");
  } else {
    return null;
  }

  try {
    const parsed = BigInt(normalized);
    return parsed > BigInt(0) && parsed <= MAX_UNSIGNED_BIGINT ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function parseProviderPaidAt(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

type ReceiptFacts = {
  orderId: number;
  paymentReference: string;
  paystackTransactionId: string;
  amountKobo: bigint;
  currency: string;
};

function receiptMatches(receipt: ReceiptFacts, expected: ReceiptFacts) {
  return (
    receipt.orderId === expected.orderId &&
    receipt.paymentReference === expected.paymentReference &&
    receipt.paystackTransactionId === expected.paystackTransactionId &&
    receipt.amountKobo === expected.amountKobo &&
    receipt.currency === expected.currency
  );
}

export async function finalizePaystackPayment(
  options: FinalizePaymentOptions
): Promise<FinalizePaymentResult> {
  const reference = typeof options.reference === "string" ? options.reference.trim() : "";

  if (!reference) return failure(400, "Reference is required.");

  const order = await prisma.order.findFirst({ where: { paymentReference: reference } });
  if (!order) return failure(404, "Order not found.");

  if (
    options.requireOwnerEmail !== undefined &&
    order.email.trim().toLowerCase() !== options.requireOwnerEmail.trim().toLowerCase()
  ) {
    return failure(403, "You are not allowed to access this order.");
  }

  if (!process.env.PAYSTACK_SECRET_KEY) {
    return failure(500, "Payment verification is not configured. Please contact support.");
  }

  const paystackResponse = await fetch(
    `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
    { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } }
  );
  const result = await paystackResponse.json().catch(() => null);

  if (!paystackResponse.ok || !result || result.status !== true) {
    return failure(400, "Payment verification failed.");
  }

  const data = result.data;
  if (!data || typeof data !== "object") return failure(400, "Payment verification failed.");
  if (data.status !== "success") return failure(400, "Payment was not successful.");
  if (data.reference !== reference) return failure(400, "Payment reference mismatch.");
  if (data.currency !== "NGN") return failure(400, "Unexpected payment currency.");

  const paidAmountKobo = data.amount;
  if (typeof paidAmountKobo !== "number" || !Number.isSafeInteger(paidAmountKobo) || paidAmountKobo <= 0) {
    return failure(400, "Invalid payment amount reported.");
  }

  const expectedAmountKobo = order.totalPrice * 100;
  if (!Number.isSafeInteger(expectedAmountKobo) || expectedAmountKobo <= 0) {
    return failure(400, "Unable to determine the expected payment amount.");
  }
  if (paidAmountKobo !== expectedAmountKobo) return failure(400, "Payment amount mismatch.");

  const paystackCustomerEmail = data.customer?.email;
  if (
    typeof paystackCustomerEmail !== "string" ||
    paystackCustomerEmail.trim().toLowerCase() !== order.email.trim().toLowerCase()
  ) {
    return failure(400, "Payment customer does not match this order.");
  }

  const paystackTransactionId = normalizeTransactionId(data.id);
  if (!paystackTransactionId) return failure(400, "Invalid payment transaction identifier.");

  const immutableReceiptFacts: ReceiptFacts = {
    orderId: order.id,
    paymentReference: reference,
    paystackTransactionId,
    amountKobo: BigInt(paidAmountKobo),
    currency: "NGN",
  };

  let receipt;

  try {
    receipt = await prisma.$transaction(async (tx) => {
      try {
        return await tx.paymentreceipt.create({
          data: {
            ...immutableReceiptFacts,
            firstVerifiedVia: options.source,
            providerPaidAt: parseProviderPaidAt(data.paid_at),
          },
        });
      } catch (error) {
        if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) {
          throw error;
        }

        const conflicts = await tx.paymentreceipt.findMany({
          where: {
            OR: [
              { orderId: order.id },
              { paymentReference: reference },
              { paystackTransactionId },
            ],
          },
        });

        if (conflicts.length !== 1 || !receiptMatches(conflicts[0], immutableReceiptFacts)) {
          throw new Error("PAYMENT_RECEIPT_SECURITY_CONFLICT");
        }
        return conflicts[0];
      }
    });
  } catch (error) {
    if (error instanceof Error && error.message === "PAYMENT_RECEIPT_SECURITY_CONFLICT") {
      return failure(409, "This payment requires manual review before it can be finalized.");
    }
    throw error;
  }

  if (receipt.status === PaymentReceiptStatus.NEEDS_REVIEW) {
    return failure(409, "This payment requires manual review before it can be finalized.", true);
  }

  if (
    receipt.status === PaymentReceiptStatus.FINALIZED &&
    FINALIZED_ORDER_STATUSES.has(order.status)
  ) {
    return { ok: true, order, alreadyFinalized: true };
  }

  // Fresh verification may reconcile a historical, already-fulfilled order without touching stock.
  if (FINALIZED_ORDER_STATUSES.has(order.status)) {
    const reconciled = await prisma.paymentreceipt.updateMany({
      where: { id: receipt.id, status: PaymentReceiptStatus.VERIFIED },
      data: { status: PaymentReceiptStatus.FINALIZED, finalizedAt: new Date() },
    });

    if (reconciled.count === 1) return { ok: true, order, alreadyFinalized: true };

    const currentReceipt = await prisma.paymentreceipt.findUnique({ where: { id: receipt.id } });
    if (currentReceipt?.status === PaymentReceiptStatus.FINALIZED) {
      return { ok: true, order, alreadyFinalized: true };
    }
    return failure(
      409,
      "This payment requires manual review before it can be finalized.",
      currentReceipt?.status === PaymentReceiptStatus.NEEDS_REVIEW
    );
  }

  try {
    const finalizedOrder = await prisma.$transaction(
      async (tx) => {
        const canonicalReceipt = await tx.paymentreceipt.findUnique({ where: { id: receipt.id } });
        if (
          !canonicalReceipt ||
          !receiptMatches(canonicalReceipt, immutableReceiptFacts) ||
          canonicalReceipt.status !== PaymentReceiptStatus.VERIFIED
        ) {
          throw new Error("PAYMENT_RECEIPT_NOT_CLAIMABLE");
        }

        const claim = await tx.order.updateMany({
          where: { id: order.id, status: "Pending" },
          data: { status: "ProcessingPayment" },
        });
        if (claim.count !== 1) throw new Error("ORDER_FINALIZATION_CONFLICT");

        const persistedItems = await tx.orderitem.findMany({ where: { orderId: order.id } });
        if (persistedItems.length === 0) throw new Error("ORDER_DATA_INVALID");

        const seenProductIds = new Set<number>();
        let recalculatedOrderTotal = 0;

        for (const { productId, quantity, price } of persistedItems) {
          if (
            !Number.isSafeInteger(productId) || productId <= 0 ||
            !Number.isSafeInteger(quantity) || quantity <= 0 ||
            !Number.isSafeInteger(price) || price <= 0 ||
            seenProductIds.has(productId)
          ) {
            throw new Error("ORDER_DATA_INVALID");
          }
          seenProductIds.add(productId);
          const lineTotal = price * quantity;
          if (!Number.isSafeInteger(lineTotal)) throw new Error("ORDER_DATA_INVALID");
          recalculatedOrderTotal += lineTotal;
          if (!Number.isSafeInteger(recalculatedOrderTotal)) throw new Error("ORDER_DATA_INVALID");
        }

        if (recalculatedOrderTotal <= 0 || recalculatedOrderTotal !== order.totalPrice) {
          throw new Error("ORDER_DATA_INVALID");
        }

        for (const item of persistedItems) {
          const stockUpdate = await tx.product.updateMany({
            where: { id: item.productId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (stockUpdate.count !== 1) throw new Error("INSUFFICIENT_STOCK");
        }

        const paidOrder = await tx.order.update({
          where: { id: order.id },
          data: { status: "Paid" },
        });

        const finalizedReceipt = await tx.paymentreceipt.updateMany({
          where: { id: receipt.id, status: PaymentReceiptStatus.VERIFIED },
          data: { status: PaymentReceiptStatus.FINALIZED, finalizedAt: new Date() },
        });
        if (finalizedReceipt.count !== 1) throw new Error("PAYMENT_RECEIPT_NOT_CLAIMABLE");

        return paidOrder;
      },
      { timeout: 20000 }
    );

    return { ok: true, order: finalizedOrder, alreadyFinalized: false };
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "INSUFFICIENT_STOCK" || error.message === "ORDER_DATA_INVALID")
    ) {
      const reviewUpdate = await prisma.paymentreceipt.updateMany({
        where: { id: receipt.id, status: PaymentReceiptStatus.VERIFIED },
        data: { status: PaymentReceiptStatus.NEEDS_REVIEW },
      });

      if (reviewUpdate.count === 0) {
        const [currentReceipt, currentOrder] = await Promise.all([
          prisma.paymentreceipt.findUnique({ where: { id: receipt.id } }),
          prisma.order.findUnique({ where: { id: order.id } }),
        ]);
        if (
          currentReceipt?.status === PaymentReceiptStatus.FINALIZED &&
          currentOrder && FINALIZED_ORDER_STATUSES.has(currentOrder.status)
        ) {
          return { ok: true, order: currentOrder, alreadyFinalized: true };
        }
      }

      return failure(409, "Your payment was received but this order requires manual review by support.", true);
    }

    if (
      error instanceof Error &&
      (error.message === "ORDER_FINALIZATION_CONFLICT" ||
        error.message === "PAYMENT_RECEIPT_NOT_CLAIMABLE")
    ) {
      const [currentReceipt, currentOrder] = await Promise.all([
        prisma.paymentreceipt.findUnique({ where: { id: receipt.id } }),
        prisma.order.findUnique({ where: { id: order.id } }),
      ]);

      if (
        currentReceipt?.status === PaymentReceiptStatus.FINALIZED &&
        currentOrder && FINALIZED_ORDER_STATUSES.has(currentOrder.status)
      ) {
        return { ok: true, order: currentOrder, alreadyFinalized: true };
      }
      if (currentReceipt?.status === PaymentReceiptStatus.NEEDS_REVIEW) {
        return failure(409, "This payment requires manual review before it can be finalized.", true);
      }
      return failure(409, "Unable to finalize this payment right now. Please retry shortly or contact support.");
    }

    throw error;
  }
}
