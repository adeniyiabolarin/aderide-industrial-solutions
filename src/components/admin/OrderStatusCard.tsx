import OrderStatus from "@/components/OrderStatus";
import OrderStatusBadge from "@/components/admin/OrderStatusBadge";

import Card from "@/components/ui/Card";

interface Props {
  id: number;
  status: string;
}

export default function OrderStatusCard({
  id,
  status,
}: Props) {
  return (
    <Card>

      <h2 className="mb-5 text-2xl font-bold">
        Update Order Status
      </h2>

      <div className="mb-5">

        <OrderStatusBadge
          status={status}
        />

      </div>

      <OrderStatus
        id={id}
        currentStatus={status}
      />

    </Card>
  );
}