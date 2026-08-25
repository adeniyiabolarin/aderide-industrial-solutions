"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";

interface DeleteProductButtonProps {
  productId: number;
}

export default function DeleteProductButton({
  productId,
}: DeleteProductButtonProps) {
  const router = useRouter();

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this product?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/products/${productId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error();
      }

      toast.success("Product deleted successfully.");

      router.refresh();
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete product.");
    }
  }

  return (
    <Button
      type="button"
      variant="danger"
      className="w-auto"
      onClick={handleDelete}
    >
      Delete
    </Button>
  );
}