"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";
import { useCheckout } from "@/context/checkoutContext";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";
import Button from "@/components/ui/Button";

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
    (sum, item) =>
      sum + item.price * item.quantity,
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

      <Card className="mb-10 text-center">

        <div className="mb-5 text-7xl">
          ✅
        </div>

        <h2 className="text-4xl font-extrabold text-green-700">
          Payment Successful
        </h2>

        <p className="mt-4 text-lg text-gray-600">
          Your payment has been received successfully.
        </p>

      </Card>

      <div className="grid gap-8 lg:grid-cols-2">

        <Card>

          <h2 className="mb-6 text-2xl font-bold">
            Order Information
          </h2>

          <div className="space-y-5">

            <div className="flex justify-between">

              <span>Order Number</span>

              <Badge variant="primary">
                #{orderNumber}
              </Badge>

            </div>

            <div className="flex justify-between">

              <span>Order Date</span>

              <span>
                {formatDate(new Date())}
              </span>

            </div>

          </div>

        </Card>

        <Card>

          <h2 className="mb-6 text-2xl font-bold">
            Customer Details
          </h2>

          <div className="space-y-4">

            <p>
              <strong>Name:</strong>{" "}
              {checkoutData.name}
            </p>

            <p>
              <strong>Email:</strong>{" "}
              {checkoutData.email}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {checkoutData.phone}
            </p>

            <p>
              <strong>Address:</strong>{" "}
              {checkoutData.address}
            </p>

          </div>

        </Card>

      </div>

      <Card className="mt-10">

        <h2 className="mb-8 text-3xl font-bold">
          Order Summary
        </h2>

        <div className="space-y-5">

          {orderItems.map((item) => (

            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border p-5 md:flex-row md:items-center"
            >

              <div>

                <h3 className="text-xl font-bold">
                  {item.name}
                </h3>

                <p className="mt-2 text-gray-500">
                  Quantity: {item.quantity}
                </p>

              </div>

              <div className="mt-4 text-left md:mt-0 md:text-right">

                <p>
                  {formatCurrency(item.price)}
                </p>

                <p className="mt-2 text-lg font-bold text-green-700">
                  {formatCurrency(
                    item.price * item.quantity
                  )}
                </p>

              </div>

            </div>

          ))}

        </div>

        <hr className="my-8" />

        <div className="flex items-center justify-between">

          <span className="text-3xl font-bold">
            Total
          </span>

          <span className="text-4xl font-extrabold text-green-700">
            {formatCurrency(total)}
          </span>

        </div>

        <div className="mt-10">

          <Button
            onClick={() => router.push("/")}
          >
            Continue Shopping
          </Button>

        </div>

      </Card>

    </main>
  );
}