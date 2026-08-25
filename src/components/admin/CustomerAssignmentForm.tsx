"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";

interface Administrator {
  id: number;
  name: string;
  email: string;
}

interface CustomerAssignmentFormProps {
  customerId: number;
  administrators: Administrator[];
  currentAdminId: number | null;
}

export default function CustomerAssignmentForm({
  customerId,
  administrators,
  currentAdminId,
}: CustomerAssignmentFormProps) {
  const router = useRouter();

  const [adminId, setAdminId] = useState(
    currentAdminId?.toString() ?? ""
  );

  const [loading, setLoading] = useState(false);

  async function handleAssignment() {
    const selectedAdminId = Number(adminId);

    if (
      !Number.isInteger(selectedAdminId) ||
      selectedAdminId <= 0
    ) {
      toast.warning(
        "Please select an administrator."
      );

      return;
    }

    if (
      selectedAdminId === currentAdminId
    ) {
      toast.warning(
        "This customer is already assigned to this administrator."
      );

      return;
    }

    const selectedAdmin =
      administrators.find(
        (administrator) =>
          administrator.id === selectedAdminId
      );

    const confirmed = window.confirm(
      `Are you sure you want to assign this customer to ${
        selectedAdmin?.name ?? "this administrator"
      }?`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/customers/assignment",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customerId,
            adminId: selectedAdminId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ??
            "Unable to assign customer."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "CUSTOMER ASSIGNMENT ERROR:",
        error
      );

      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error(
          "Unable to assign customer. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <label
        htmlFor="adminId"
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        Select Administrator
      </label>

      <select
        id="adminId"
        name="adminId"
        value={adminId}
        onChange={(event) =>
          setAdminId(event.target.value)
        }
        disabled={loading || administrators.length === 0}
        className="w-full rounded-lg border px-4 py-3 outline-none transition focus:border-blue-500 disabled:cursor-not-allowed disabled:bg-gray-100"
      >
        <option value="" disabled>
          Select an administrator
        </option>

        {administrators.map((administrator) => (
          <option
            key={administrator.id}
            value={administrator.id}
          >
            {administrator.name} —{" "}
            {administrator.email}
          </option>
        ))}
      </select>

      {administrators.length === 0 && (
        <p className="mt-2 text-sm text-red-600">
          No administrators are currently available.
        </p>
      )}

      <div className="mt-6">
        <Button
          type="button"
          variant="primary"
          onClick={handleAssignment}
          disabled={
            loading ||
            administrators.length === 0 ||
            !adminId
          }
        >
          {loading
            ? "Assigning..."
            : currentAdminId
            ? "Reassign Customer"
            : "Assign Customer"}
        </Button>
      </div>
    </div>
  );
}