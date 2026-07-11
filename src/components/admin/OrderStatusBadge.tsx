import Badge from "@/components/ui/Badge";

interface OrderStatusBadgeProps {
  status: string;
}

export default function OrderStatusBadge({
  status,
}: OrderStatusBadgeProps) {
  const normalizedStatus =
    status.trim().toLowerCase();

  const variant =
    normalizedStatus === "delivered"
      ? "success"
      : normalizedStatus === "cancelled"
      ? "danger"
      : normalizedStatus === "pending"
      ? "warning"
      : normalizedStatus === "paid"
      ? "primary"
      : normalizedStatus === "processing"
      ? "primary"
      : normalizedStatus === "shipped"
      ? "primary"
      : "gray";

  const label =
    normalizedStatus.charAt(0).toUpperCase() +
    normalizedStatus.slice(1);

  return (
    <Badge variant={variant}>
      {label}
    </Badge>
  );
}