"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import { useCheckout } from "@/context/checkoutContext";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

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

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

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

      <SectionTitle
        title="Order Confirmed"
        subtitle="Thank you for shopping with My Store."
      />

      {/* Success Card */}

      <Card className="mb-10 text-center">

        <div className="mb-4 text-7xl">
          ✅
        </div>

        <h2 className="text-4xl font-extrabold text-green-700">
          Payment Successful
        </h2>

        <p className="mt-4 text-lg text-gray-600">
          Your payment has been received successfully.
        </p>

      </Card>

      {/* Order Info + Customer */}

      <div className="grid gap-8 lg:grid-cols-2">

        <Card>

          <h2 className="mb-6 border-b pb-3 text-2xl font-bold text-gray-800">
            📦 Order Information
          </h2>

          <div className="space-y-5">

            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">

              <span className="font-semibold text-gray-600">
                Order Number
              </span>

              <Badge variant="primary">
                #{orderNumber}
              </Badge>

            </div>

            <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">

              <span className="font-semibold text-gray-600">
                Order Date
              </span>

              <span className="font-semibold text-gray-900">
                {formatDate(new Date())}
              </span>

            </div>

          </div>

        </Card>

        <Card>

          <h2 className="mb-6 border-b pb-3 text-2xl font-bold text-gray-800">
            👤 Customer Details
          </h2>

          <div className="space-y-4">

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Name
              </p>

              <p className="mt-1 text-lg font-semibold text-gray-900">
                {checkoutData.name}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Email
              </p>

              <p className="mt-1 text-lg text-gray-900 break-all">
                {checkoutData.email}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Phone
              </p>

              <p className="mt-1 text-lg text-gray-900">
                {checkoutData.phone}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                Delivery Address
              </p>

              <p className="mt-1 text-lg text-gray-900">
                {checkoutData.address}
              </p>
            </div>

          </div>

        </Card>

      </div>

      {/* Order Summary */}

      <Card className="mt-10">

        <h2 className="mb-8 border-b pb-4 text-3xl font-bold text-gray-800">
          🛍 Order Summary
        </h2>

        <div className="space-y-5">

          {orderItems.map((item) => (

            <div
              key={item.id}
              className="rounded-xl border border-gray-200 bg-gray-50 p-6 transition hover:shadow-md"
            >

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>

                  <h3 className="text-xl font-bold text-gray-900">
                    {item.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-3">

                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                      Qty: {item.quantity}
                    </span>

                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                      {formatCurrency(item.price)}
                    </span>

                  </div>

                </div>

                <div className="text-left md:text-right">

                  <p className="text-sm text-gray-500">
                    Subtotal
                  </p>

                  <p className="text-3xl font-extrabold text-green-700">
                    {formatCurrency(
                      item.price * item.quantity
                    )}
                  </p>

                </div>

              </div>

            </div>

          ))}

        </div>

        <div className="my-10 border-t"></div>

        <div className="flex items-center justify-between rounded-xl bg-green-50 p-6">

          <span className="text-2xl font-bold text-gray-800">
            Grand Total
          </span>

          <span className="text-4xl font-extrabold text-green-700">
            {formatCurrency(total)}
          </span>

        </div>

        <div className="mt-10 flex justify-center">

          <Button
            variant="success"
            className="px-10"
            onClick={() => router.push("/")}
          >
            Continue Shopping
          </Button>

        </div>

      </Card>

    </main>
  );
}