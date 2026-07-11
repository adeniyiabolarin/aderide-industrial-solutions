import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

import Card from "@/components/ui/Card";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface OrderCustomerInfoProps {
  order: {
    customer: string;
    email: string;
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
    <Card className="mb-8">

      <h2 className="mb-6 text-2xl font-bold">
        Customer Information
      </h2>

      <div className="grid gap-6 md:grid-cols-2">

        <InfoItem
          label="Customer"
          value={order.customer}
        />

        <InfoItem
          label="Email"
          value={order.email}
        />

        <InfoItem
          label="Total Amount"
          value={
            <span className="text-2xl font-bold text-green-700">
              {formatCurrency(order.totalPrice)}
            </span>
          }
        />

        <InfoItem
          label="Order Date"
          value={formatDate(order.createdAt)}
        />

        <InfoItem
          label="Payment Reference"
          value={
            <span className="break-all">
              {order.paymentReference ?? "---"}
            </span>
          }
        />

        <InfoItem
          label="Products Purchased"
          value={order.orderitem.length}
        />

        <InfoItem
          label="Current Status"
          value={
            <OrderStatusBadge
              status={order.status}
            />
          }
        />

      </div>

    </Card>
  );
}

interface InfoItemProps {
  label: string;
  value: React.ReactNode;
}

function InfoItem({
  label,
  value,
}: InfoItemProps) {
  return (
    <div>

      <p className="text-sm text-gray-500">
        {label}
      </p>

      <div className="mt-1">
        {value}
      </div>

    </div>
  );
}