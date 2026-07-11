"use client";

import Button from "@/components/ui/Button";

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
}

export default function QuantitySelector({
  quantity,
  onQuantityChange,
}: QuantitySelectorProps) {
  return (
    <div className="flex items-center gap-3">

      <Button
        type="button"
        variant="secondary"
        className="h-11 w-11 px-0 rounded-lg"
        disabled={quantity <= 1}
        onClick={() => {
          if (quantity > 1) {
            onQuantityChange(quantity - 1);
          }
        }}
      >
        −
      </Button>

      <div className="flex h-11 min-w-[60px] items-center justify-center rounded-lg border border-gray-300 bg-gray-50 px-4">

        <span className="text-lg font-bold text-gray-800">
          {quantity}
        </span>

      </div>

      <Button
        type="button"
        variant="secondary"
        className="h-11 w-11 px-0 rounded-lg"
        onClick={() => onQuantityChange(quantity + 1)}
      >
        +
      </Button>

    </div>
  );
}