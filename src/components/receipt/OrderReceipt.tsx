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

      <Card>

        <div className="mb-10 text-center">

          <h1 className="text-4xl font-extrabold text-green-700">
            My Store
          </h1>

          <p className="mt-2 text-gray-500">
            Official Payment Receipt
          </p>

        </div>

        {/* Order Information */}

        <div className="grid gap-8 lg:grid-cols-2">

          <Card>

            <h2 className="mb-6 border-b pb-3 text-2xl font-bold">
              📦 Order Information
            </h2>

            <div className="space-y-5">

              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">

                <span className="font-semibold">
                  Order Number
                </span>

                <Badge variant="primary">
                  #{orderNumber}
                </Badge>

              </div>

              <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">

                <span className="font-semibold">
                  Date
                </span>

                <span>
                  {formatDate(new Date())}
                </span>

              </div>

            </div>

          </Card>

          <Card>

            <h2 className="mb-6 border-b pb-3 text-2xl font-bold">
              👤 Customer Details
            </h2>

            <div className="space-y-4">

              <div>

                <p className="text-sm text-gray-500">
                  Name
                </p>

                <p className="font-semibold">
                  {checkoutData.name}
                </p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Email
                </p>

                <p>{checkoutData.email}</p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Phone
                </p>

                <p>{checkoutData.phone}</p>

              </div>

              <div>

                <p className="text-sm text-gray-500">
                  Address
                </p>

                <p>{checkoutData.address}</p>

              </div>

            </div>

          </Card>

        </div>

        {/* Products */}

        <div className="mt-10">

          <h2 className="mb-6 border-b pb-3 text-2xl font-bold">
            🛍 Purchased Items
          </h2>

          <div className="space-y-5">

            {orderItems.map((item) => (

              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border p-5"
              >

                <div>

                  <h3 className="font-bold">
                    {item.name}
                  </h3>

                  <p className="text-sm text-gray-500">
                    Qty: {item.quantity}
                  </p>

                </div>

                <div className="text-right">

                  <p className="font-semibold">
                    {formatCurrency(item.price)}
                  </p>

                  <p className="text-green-700 font-bold">
                    {formatCurrency(
                      item.price * item.quantity
                    )}
                  </p>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* Total */}

        <div className="mt-10 flex items-center justify-between rounded-xl bg-green-50 p-6">

          <span className="text-2xl font-bold">
            Grand Total
          </span>

          <span className="text-3xl font-extrabold text-green-700">
            {formatCurrency(total)}
          </span>

        </div>

        <div className="mt-10 border-t pt-6 text-center text-sm text-gray-500">

          Thank you for shopping with My Store.

          <br />

          This receipt serves as proof of payment.

        </div>

      </Card>

    </div>
  );
}