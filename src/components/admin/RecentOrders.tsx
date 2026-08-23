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
  const statusStyles: Record<string, string> = {
    Paid: "bg-emerald-100 text-emerald-700",
    Pending: "bg-amber-100 text-amber-700",
    Processing: "bg-blue-100 text-blue-700",
    Cancelled: "bg-rose-100 text-rose-700",
    default: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Recent Orders</h2>

        <Link href="/admin/orders" className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline">
          View All
        </Link>
      </div>

      {orders.length === 0 ? (
        <p className="text-slate-500">No orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">#{order.id} • {order.customer}</p>
                <p className="mt-1 text-sm text-slate-500">{formatDate(order.createdAt)}</p>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-bold text-emerald-700">{formatCurrency(order.totalPrice)}</p>
                <span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status] ?? statusStyles.default}`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}