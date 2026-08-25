"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";

interface Props {
  id: number;
  currentStatus: string;
}

const STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

export default function OrderStatus({
  id,
  currentStatus,
}: Props) {
  const router = useRouter();

  const [status, setStatus] =
    useState(currentStatus);

  const [saving, setSaving] =
    useState(false);

  const [, startTransition] =
    useTransition();

  async function saveStatus() {
    setSaving(true);

    try {
      const response = await fetch(
        `/api/orders/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ??
            "Unable to update order."
        );
      }

      toast.success("Order updated successfully.");

      startTransition(() => {
        router.refresh();
      });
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
    <div className="flex flex-col gap-4 md:flex-row md:items-center">

      <select
        value={status}
        disabled={saving}
        onChange={(e) =>
          setStatus(e.target.value)
        }
        className="rounded-lg border border-gray-300 px-4 py-2 outline-none focus:border-blue-600"
      >
        {STATUSES.map((item) => (
          <option
            key={item}
            value={item}
          >
            {item}
          </option>
        ))}
      </select>

      <Button
        variant="primary"
        onClick={saveStatus}
        disabled={
          saving ||
          status === currentStatus
        }
      >
        {saving
          ? "Saving..."
          : "Save Status"}
      </Button>

    </div>
  );
}