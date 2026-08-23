"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
  const [error, setError] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const selectedAdminId = Number(adminId);

    if (
      !Number.isInteger(selectedAdminId) ||
      selectedAdminId <= 0
    ) {
      setError(
        "Please select an administrator."
      );

      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/customers/assignment",
        {
          method: "PATCH",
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

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while assigning the customer."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div>
        <label
          htmlFor="administrator"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Responsible Administrator
        </label>

        <select
          id="administrator"
          value={adminId}
          onChange={(event) =>
            setAdminId(event.target.value)
          }
          disabled={
            loading ||
            administrators.length === 0
          }
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          <option value="">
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
      </div>

      {administrators.length === 0 && (
        <p className="text-sm text-red-600">
          No administrators are currently available
          for assignment.
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={
          loading ||
          administrators.length === 0
        }
      >
        {loading
          ? "Assigning..."
          : currentAdminId
          ? "Reassign Customer"
          : "Assign Customer"}
      </Button>
    </form>
  );
}