"use client";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";
import { SITE } from "@/lib/site";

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
  orderNumber: number;
  orderStatus: string;
  orderDate: string;
  totalPrice: number;
}

export default function OrderReceipt({
  checkoutData,
  orderItems,
  orderNumber,
  orderStatus,
  orderDate,
  totalPrice,
}: OrderReceiptProps) {
  const isAwaitingQuote = orderStatus === "Awaiting Quote";

  return (
    <Card className="mx-auto max-w-5xl bg-white shadow-xl">
      {/* ========================= */}
      {/* Header */}
      {/* ========================= */}

      <div className="border-b pb-8 text-center">
        <h1 className="text-4xl font-extrabold text-green-700">
          {SITE.name}
        </h1>

        <p className="mt-2 text-gray-500">
          {isAwaitingQuote ? "Quote Request Summary" : "Official Order Receipt"}
        </p>

        <div className="mt-5">
          <Badge variant={isAwaitingQuote ? "warning" : "success"}>
            {orderStatus.toUpperCase()}
          </Badge>
        </div>
      </div>

      {/* ========================= */}
      {/* Order + Customer */}
      {/* ========================= */}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2 className="mb-5 border-b pb-2 text-xl font-bold text-gray-800">
            📦 Order Information
          </h2>

          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-500">
                Order Number
              </span>

              <span className="font-bold text-gray-800">
                #{orderNumber}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">
                Order Date
              </span>

              <span className="font-semibold text-gray-800">
                {formatDate(new Date(orderDate))}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">
                {isAwaitingQuote ? "Order Status" : "Payment Status"}
              </span>

              <Badge variant={isAwaitingQuote ? "warning" : "success"}>
                {orderStatus}
              </Badge>
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-5 border-b pb-2 text-xl font-bold text-gray-800">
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

              <p className="break-all text-gray-900">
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
      {/* Items */}
      {/* ========================= */}

      <div className="mt-12">
        <h2 className="mb-6 border-b pb-3 text-2xl font-bold text-gray-800">
          🛍 {isAwaitingQuote ? "Requested Items" : "Purchased Items"}
        </h2>

        <div className="space-y-4">
          {orderItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-gray-200 p-5"
            >
              <div>
                <h3 className="text-lg font-bold text-gray-800">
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
                    item.price *
                      item.quantity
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
          <span className="text-2xl font-bold text-gray-800">
            {isAwaitingQuote ? "Estimated Total" : "Grand Total"}
          </span>

          <span className="text-4xl font-extrabold text-green-700">
            {formatCurrency(totalPrice)}
          </span>
        </div>
      </div>

      {/* ========================= */}
      {/* Footer */}
      {/* ========================= */}

      <div className="mt-12 border-t pt-8 text-center">
        <p className="font-semibold text-gray-700">
          Thank you for shopping with {SITE.name}.
        </p>

        <p className="mt-2 text-sm text-gray-500">
          {isAwaitingQuote
            ? "Our sales team will follow up using the contact details above."
            : "We appreciate your trust in us. This receipt serves as your official proof of payment and order confirmation."}
        </p>

        <p className="mt-6 text-xs text-gray-800">
          Generated on {formatDate(new Date())}
        </p>
      </div>
    </Card>
  );
}
