"use client";

import { useEffect, useRef } from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { toast } from "sonner";

import { useCart } from "@/context/CartContext";

export default function PaymentSuccessContent() {
  const searchParams =
    useSearchParams();

  const router = useRouter();

  const { clearCart } = useCart();

  const hasVerified =
    useRef(false);

  useEffect(() => {
    if (hasVerified.current) return;

    hasVerified.current = true;

    async function verifyPayment() {
      const reference =
        searchParams.get("reference");

      if (!reference) {
        toast.warning(
          "Invalid payment reference."
        );

        router.replace("/checkout");

        return;
      }

      try {
        // =====================================
        // VERIFY PAYMENT
        // =====================================

        const verifyResponse =
          await fetch(
            `/api/paystack/verify?reference=${reference}`
          );

        const verifyData =
          await verifyResponse.json();

        if (
          !verifyResponse.ok ||
          !verifyData.success
        ) {
          throw new Error(
            verifyData.message ??
              "Payment verification failed."
          );
        }

        const verifiedOrderId =
          verifyData.order?.id;

        if (
          typeof verifiedOrderId !== "number" ||
          !Number.isSafeInteger(verifiedOrderId) ||
          verifiedOrderId <= 0
        ) {
          throw new Error(
            "Unable to identify the verified order."
          );
        }

        // =====================================
        // CLEAR SHOPPING CART
        // =====================================

        clearCart();

        // =====================================
        // REMOVE CHECKOUT LOCAL STORAGE
        // =====================================

        localStorage.removeItem(
          "checkoutData"
        );

        localStorage.removeItem(
          "orderItems"
        );

        // =====================================
        // GO TO CONFIRMATION PAGE
        // =====================================

        router.replace(
          `/order-confirmation?orderId=${verifiedOrderId}`
        );
      } catch (error) {
        console.error(error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Unable to verify payment."
        );

        router.replace(
          "/checkout"
        );
      }
    }

    verifyPayment();
  }, [
    searchParams,
    router,
    clearCart,
  ]);

  return (
    <main className="mx-auto max-w-3xl p-10">
      <h1 className="text-3xl font-bold">
        Verifying Payment...
      </h1>

      <p className="mt-4">
        Please wait while we verify
        your payment.
      </p>
    </main>
  );
}
