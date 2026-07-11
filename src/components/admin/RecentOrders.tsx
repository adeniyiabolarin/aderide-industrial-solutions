import Link from "next/link";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface RecentOrder {
  id: number;
  customer: string;
  totalPrice: number;
  status: string;
  createdAt: Date;
}

interface RecentOrdersProps {
  orders: RecentOrder[];
}

export default function RecentOrders({
  orders,
}: RecentOrdersProps) {
  return (
    <div className="rounded-2xl bg-white p-8 shadow-lg">

      <div className="mb-6 flex items-center justify-between">

        <h2 className="text-2xl font-bold">
          Recent Orders
        </h2>

        <Link
          href="/admin/orders"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          View All
        </Link>

      </div>

      {orders.length === 0 ? (

        <p className="text-gray-500">
          No orders yet.
        </p>

      ) : (

        <div className="space-y-4">

          {orders.map((order) => (

            <div
              key={order.id}
              className="flex items-center justify-between border-b pb-3 last:border-b-0"
            >

              <div>

                <p className="font-semibold">
                  #{order.id} • {order.customer}
                </p>

                <p className="text-sm text-gray-500">
                  {formatDate(order.createdAt)}
                </p>

              </div>

              <div className="text-right">

                <p className="font-bold text-green-700">
                  {formatCurrency(order.totalPrice)}
                </p>

                <p className="text-sm text-gray-500">
                  {order.status}
                </p>

              </div>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}