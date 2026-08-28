"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import OrderStatusBadge from "@/components/admin/OrderStatusBadge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

interface Props {
  id: number;
  status: string;
}

const allowedTransitions: Record<string, readonly string[]> = {
  Pending: ["Cancelled"],
  Paid: ["Processing"],
  Processing: ["Shipped"],
  Shipped: ["Delivered"],
};

export default function OrderStatusCard({
  id,
  status,
}: Props) {
  const router = useRouter();
  const options = allowedTransitions[status] ?? [];
  const nextStatus = options[0] ?? "";
  const [saving, setSaving] = useState(false);
  const [, startTransition] = useTransition();

  async function saveStatus() {
    if (
      !nextStatus ||
      !options.includes(nextStatus)
    ) {
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`/api/orders/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "Unable to update order.");
      }

      toast.success("Order updated successfully.");
      startTransition(() => router.refresh());
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update order."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <h2 className="mb-5 text-2xl font-bold text-slate-900">
        Update Order Status
      </h2>

      <div className="mb-5">
        <OrderStatusBadge status={status} />
      </div>

      {options.length > 0 ? (
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <select
            key={status}
            defaultValue={nextStatus}
            disabled={saving}
            className="rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-600"
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <Button
            variant="primary"
            onClick={saveStatus}
            disabled={
              saving ||
              !nextStatus ||
              !options.includes(nextStatus)
            }
          >
            {saving ? "Saving..." : "Save Status"}
          </Button>
        </div>
      ) : (
        <p className="text-sm text-slate-600">
          No further status changes are available.
        </p>
      )}
    </Card>
  );
}
