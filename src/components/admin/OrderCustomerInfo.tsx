import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

import Card from "@/components/ui/Card";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface OrderCustomerInfoProps {
  order: {
    customer: string;
    email: string;
    phone: string | null;
    deliveryAddress: string | null;
    city: string | null;
    state: string | null;
    totalPrice: number;
    createdAt: Date;
    paymentReference: string | null;
    status: string;
    orderitem: {
      id: number;
    }[];
  };
}

export default function OrderCustomerInfo({
  order,
}: OrderCustomerInfoProps) {
  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <h2 className="mb-6 text-2xl font-bold text-slate-900">Customer Information</h2>

      <div className="grid gap-6 md:grid-cols-2">
        <InfoItem label="Customer" value={<span className="font-semibold text-slate-800">{order.customer}</span>} />
        <InfoItem label="Email" value={<span className="break-all text-slate-700">{order.email}</span>} />
        <InfoItem label="Phone" value={<span className="break-all text-slate-700">{order.phone || "Not available"}</span>} />
        <InfoItem label="Delivery Address" value={<span className="break-all text-slate-700">{order.deliveryAddress || "Not available"}</span>} />
        <InfoItem label="City" value={<span className="text-slate-700">{order.city || "Not available"}</span>} />
        <InfoItem label="State" value={<span className="text-slate-700">{order.state || "Not available"}</span>} />
        <InfoItem label="Total Amount" value={<span className="text-2xl font-black text-emerald-700">{formatCurrency(order.totalPrice)}</span>} />
        <InfoItem label="Order Date" value={<span className="text-slate-700">{formatDate(order.createdAt)}</span>} />
        <InfoItem label="Payment Reference" value={<span className="break-all text-slate-700">{order.paymentReference ?? "---"}</span>} />
        <InfoItem label="Products Purchased" value={<span className="font-semibold text-slate-800">{order.orderitem.length}</span>} />
        <InfoItem label="Current Status" value={<OrderStatusBadge status={order.status} />} />
      </div>
    </Card>
  );
}

interface InfoItemProps {
  label: string;
  value: React.ReactNode;
}

function InfoItem({ label, value }: InfoItemProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <div className="mt-2">{value}</div>
    </div>
  );
}