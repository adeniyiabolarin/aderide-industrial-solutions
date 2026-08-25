"use client";

import { useEffect, useRef } from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { toast } from "sonner";

import { useCheckout } from "@/context/checkoutContext";
import { useCart } from "@/context/CartContext";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export default function PaymentSuccessContent() {
  const searchParams =
    useSearchParams();

  const router = useRouter();

  const {
    setCheckoutData,
    setOrderItems,
    setOrderNumber,
  } = useCheckout();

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

        // =====================================
        // RESTORE CHECKOUT DATA
        // =====================================

        const savedCheckout =
          localStorage.getItem(
            "checkoutData"
          );

        const savedItems =
          localStorage.getItem(
            "orderItems"
          );

        if (
          savedCheckout &&
          savedItems
        ) {
          const checkoutData =
            JSON.parse(savedCheckout);

          const orderItems: CartItem[] =
            JSON.parse(savedItems);

          setCheckoutData(
            checkoutData
          );

          setOrderItems(
            orderItems
          );
        }

        // =====================================
        // SAVE ORDER NUMBER
        // =====================================

        if (
          verifyData.order?.id
        ) {
          setOrderNumber(
            verifyData.order.id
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
          "/order-confirmation"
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
    setCheckoutData,
    setOrderItems,
    setOrderNumber,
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