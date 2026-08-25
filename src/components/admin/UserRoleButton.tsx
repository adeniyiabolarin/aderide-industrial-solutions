"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";

interface UserRoleButtonProps {
  userId: number;
  currentRole: string;
}

export default function UserRoleButton({
  userId,
  currentRole,
}: UserRoleButtonProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  async function handleRoleChange() {
    const action =
      currentRole === "USER"
        ? "make this user an Admin"
        : "remove Admin privileges from this user";

    const confirmed = window.confirm(
      `Are you sure you want to ${action}?`
    );

    if (!confirmed) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/users/role",
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId,
            role:
              currentRole === "USER"
                ? "ADMIN"
                : "USER",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ??
            "Unable to update user role."
        );
      }

      router.refresh();
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant={
        currentRole === "USER"
          ? "success"
          : "danger"
      }
      onClick={handleRoleChange}
      disabled={loading}
    >
      {loading
        ? "Updating..."
        : currentRole === "USER"
        ? "Make Admin"
        : "Remove Admin"}
    </Button>
  );
}