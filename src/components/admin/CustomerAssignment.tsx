"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";

interface Admin {
  id: number;
  name: string;
  email: string;
}

interface CustomerAssignmentProps {
  customerId: number;
  currentAdminId?: number | null;
}

export default function CustomerAssignment({
  customerId,
  currentAdminId = null,
}: CustomerAssignmentProps) {
  const router = useRouter();

  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedAdminId, setSelectedAdminId] =
    useState<string>(
      currentAdminId ? String(currentAdminId) : ""
    );

  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAdmins() {
      try {
        setLoadingAdmins(true);
        setError("");

        const response = await fetch(
          "/api/admin/customers/admins",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message ??
              "Unable to load administrators."
          );
        }

        if (!cancelled) {
          setAdmins(data.admins);
        }
      } catch (error) {
        console.error(error);

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load administrators."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingAdmins(false);
        }
      }
    }

    loadAdmins();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleAssignment() {
    if (!selectedAdminId) {
      setError("Please select an administrator.");
      return;
    }

    const adminId = Number(selectedAdminId);

    if (!Number.isInteger(adminId) || adminId <= 0) {
      setError("Please select a valid administrator.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const response = await fetch(
        "/api/admin/customers/assign",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customerId,
            adminId,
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
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to assign customer."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex min-w-[260px] flex-col gap-2">
      <div className="flex items-center gap-2">
        <select
          value={selectedAdminId}
          onChange={(event) =>
            setSelectedAdminId(event.target.value)
          }
          disabled={loadingAdmins || saving}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
          aria-label="Assign customer to administrator"
        >
          <option value="">
            {loadingAdmins
              ? "Loading admins..."
              : "Select admin"}
          </option>

          {admins.map((admin) => (
            <option
              key={admin.id}
              value={admin.id}
            >
              {admin.name} — {admin.email}
            </option>
          ))}
        </select>

        <Button
          variant="primary"
          onClick={handleAssignment}
          disabled={
            loadingAdmins ||
            saving ||
            !selectedAdminId
          }
        >
          {saving ? "Saving..." : "Assign"}
        </Button>
      </div>

      {error && (
        <p
          className="text-xs font-medium text-red-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}