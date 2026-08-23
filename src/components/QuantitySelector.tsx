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
    <div className="inline-flex items-center overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm">
      <Button
        type="button"
        variant="secondary"
        className="h-11 w-11 rounded-none border-0 px-0 text-xl font-semibold shadow-none"
        disabled={quantity <= 1}
        onClick={() => {
          if (quantity > 1) {
            onQuantityChange(quantity - 1);
          }
        }}
      >
        −
      </Button>

      <div className="flex h-11 min-w-[70px] items-center justify-center border-x border-slate-200 bg-slate-50 px-4">
        <span className="text-base font-bold text-slate-900">{quantity}</span>
      </div>

      <Button
        type="button"
        variant="secondary"
        className="h-11 w-11 rounded-none border-0 px-0 text-xl font-semibold shadow-none"
        onClick={() => onQuantityChange(quantity + 1)}
      >
        +
      </Button>
    </div>
  );
}