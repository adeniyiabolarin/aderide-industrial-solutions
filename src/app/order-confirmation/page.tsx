"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import { useCheckout } from "@/context/checkoutContext";

import EmptyState from "@/components/ui/EmptyState";

import OrderReceipt from "@/components/receipt/OrderReceipt";
import ReceiptActions from "@/components/receipt/ReceiptActions";

export default function OrderConfirmationPage() {
  const router = useRouter();

  const { user } = useAuth();

  const {
    checkoutData,
    orderItems,
    orderNumber,
  } = useCheckout();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [user, router]);

  if (orderItems.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <EmptyState
          icon="🛒"
          title="No Order Found"
          description="There is no completed order to display."
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">

      <OrderReceipt
        checkoutData={checkoutData}
        orderItems={orderItems}
        orderNumber={orderNumber}
      />

      <ReceiptActions
        orderNumber={orderNumber}
        customerName={checkoutData.name}
        email={checkoutData.email}
        phone={checkoutData.phone}
        address={checkoutData.address}
        items={orderItems}
        onContinueShopping={() => router.push("/")}
      />

    </main>
  );
}