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
    <Card className="overflow-hidden border-slate-200 bg-white p-0 shadow-sm">
      <div className="overflow-x-auto">
        <Table>
          <thead className="bg-slate-100">
            <tr>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">ID</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Customer</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Email</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Products</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Total</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Payment Ref</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Status</th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Date</th>
              <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">Action</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-slate-200 transition hover:bg-slate-50 odd:bg-white even:bg-slate-50/70">
                <td className="px-5 py-4">
                  <Link href={`/admin/orders/${order.id}`} className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
                    #{order.id}
                  </Link>
                </td>

                <td className="px-5 py-4 font-medium text-slate-800">{order.customer}</td>
                <td className="px-5 py-4 text-slate-600">{order.email}</td>
                <td className="px-5 py-4 text-slate-700">{order.orderitem.length}</td>
                <td className="px-5 py-4 font-bold text-emerald-700">{formatCurrency(order.totalPrice)}</td>
                <td className="max-w-[220px] truncate px-5 py-4 text-slate-600">{order.paymentReference ?? "---"}</td>
                <td className="px-5 py-4"><OrderStatusBadge status={order.status} /></td>
                <td className="px-5 py-4 text-slate-600">{formatDate(order.createdAt)}</td>
                <td className="px-5 py-4 text-center"><OrderStatus id={order.id} currentStatus={order.status} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}