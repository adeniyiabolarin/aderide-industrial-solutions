import Link from "next/link";

import OrderStatus from "@/components/OrderStatus";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

import Card from "@/components/ui/Card";
import Table from "@/components/ui/Table";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface OrderItem {
  id: number;
}

interface Order {
  id: number;
  customer: string;
  email: string;
  totalPrice: number;
  paymentReference: string | null;
  status: string;
  createdAt: Date;
  orderitem: OrderItem[];
}

interface OrdersTableProps {
  orders: Order[];
}

export default function OrdersTable({
  orders,
}: OrdersTableProps) {
  return (
    <Card className="p-0">

      <Table>

        <thead className="bg-gray-100">

          <tr>

            <th className="px-6 py-4 text-left">
              ID
            </th>

            <th className="px-6 py-4 text-left">
              Customer
            </th>

            <th className="px-6 py-4 text-left">
              Email
            </th>

            <th className="px-6 py-4 text-left">
              Products
            </th>

            <th className="px-6 py-4 text-left">
              Total
            </th>

            <th className="px-6 py-4 text-left">
              Payment Ref
            </th>

            <th className="px-6 py-4 text-left">
              Status
            </th>

            <th className="px-6 py-4 text-left">
              Date
            </th>

            <th className="px-6 py-4 text-center">
              Action
            </th>

          </tr>

        </thead>

        <tbody>

          {orders.map((order) => (

            <tr
              key={order.id}
              className="border-t transition hover:bg-gray-50"
            >

              <td className="px-6 py-4">

                <Link
                  href={`/admin/orders/${order.id}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  #{order.id}
                </Link>

              </td>

              <td className="px-6 py-4 font-medium">
                {order.customer}
              </td>

              <td className="px-6 py-4">
                {order.email}
              </td>

              <td className="px-6 py-4">
                {order.orderitem.length}
              </td>

              <td className="px-6 py-4 font-bold text-green-700">
                {formatCurrency(order.totalPrice)}
              </td>

              <td className="max-w-[220px] truncate px-6 py-4">
                {order.paymentReference ?? "---"}
              </td>

              <td className="px-6 py-4">
                <OrderStatusBadge
                  status={order.status}
                />
              </td>

              <td className="px-6 py-4">
                {formatDate(order.createdAt)}
              </td>

              <td className="px-6 py-4 text-center">

                <OrderStatus
                  id={order.id}
                  currentStatus={order.status}
                />

              </td>

            </tr>

          ))}

        </tbody>

      </Table>

    </Card>
  );
}