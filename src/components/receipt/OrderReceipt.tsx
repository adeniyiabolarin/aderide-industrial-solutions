"use client";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CheckoutData {
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface OrderReceiptProps {
  checkoutData: CheckoutData;
  orderItems: OrderItem[];
  orderNumber: number | null;
}

export default function OrderReceipt({
  checkoutData,
  orderItems,
  orderNumber,
}: OrderReceiptProps) {
  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div id="receipt">

      <Card className="mx-auto max-w-5xl bg-white shadow-xl">

        {/* ========================= */}
        {/* Header */}
        {/* ========================= */}

        <div className="border-b pb-8 text-center">

          <h1 className="text-4xl font-extrabold text-green-700">
            MY STORE
          </h1>

          <p className="mt-2 text-gray-500">
            Official Payment Receipt
          </p>

          <div className="mt-5">
            <Badge variant="success">
              PAYMENT SUCCESSFUL
            </Badge>
          </div>

        </div>

        {/* ========================= */}
        {/* Order + Customer */}
        {/* ========================= */}

        <div className="mt-10 grid gap-10 lg:grid-cols-2">

          <section>

            <h2 className="mb-5 text-xl font-bold border-b pb-2">
              📦 Order Information
            </h2>

            <div className="space-y-4">

              <div className="flex justify-between">

                <span className="text-gray-500">
                  Order Number
                </span>

                <span className="font-bold">
                  #{orderNumber}
                </span>

              </div>

              <div className="flex justify-between">

                <span className="text-gray-500">
                  Order Date
                </span>

                <span className="font-semibold">
                  {formatDate(new Date())}
                </span>

              </div>

              <div className="flex justify-between">

                <span className="text-gray-500">
                  Payment Status
                </span>

                <Badge variant="success">
                  Paid
                </Badge>

              </div>

            </div>

          </section>

          <section>

            <h2 className="mb-5 text-xl font-bold border-b pb-2">
              👤 Customer Details
            </h2>

            <div className="space-y-4">

              <div>

                <p className="text-sm text-gray-500">
                  Full Name
                </p>

                <p className="font-semibold text-gray-900">
                  {checkoutData.name}
                </p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Email
                </p>

                <p className="text-gray-900 break-all">
                  {checkoutData.email}
                </p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Phone
                </p>

                <p className="text-gray-900">
                  {checkoutData.phone}
                </p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Delivery Address
                </p>

                <p className="text-gray-900">
                  {checkoutData.address}
                </p>

              </div>

            </div>

          </section>

        </div>

        {/* ========================= */}
        {/* Purchased Items */}
        {/* ========================= */}

        <div className="mt-12">

          <h2 className="mb-6 text-2xl font-bold border-b pb-3">
            🛍 Purchased Items
          </h2>

          <div className="space-y-4">

            {orderItems.map((item) => (

              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-gray-200 p-5"
              >

                <div>

                  <h3 className="text-lg font-bold">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>

                </div>

                <div className="text-right">

                  <p className="text-gray-500">
                    {formatCurrency(item.price)}
                  </p>

                  <p className="mt-1 text-xl font-bold text-green-700">
                    {formatCurrency(
                      item.price * item.quantity
                    )}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* ========================= */}
        {/* Total */}
        {/* ========================= */}

        <div className="mt-10 rounded-xl bg-green-50 p-6">

          <div className="flex items-center justify-between">

            <span className="text-2xl font-bold">
              Grand Total
            </span>

            <span className="text-4xl font-extrabold text-green-700">
              {formatCurrency(total)}
            </span>

          </div>

        </div>

        {/* ========================= */}
        {/* Footer */}
        {/* ========================= */}

        <div className="mt-12 border-t pt-8 text-center">

          <p className="font-semibold text-gray-700">
            Thank you for shopping with My Store.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            This receipt serves as proof of payment.
          </p>

          <p className="mt-6 text-xs text-gray-400">
            Generated on {formatDate(new Date())}
          </p>

        </div>

      </Card>

    </div>
  );
}