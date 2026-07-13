"use client";

import Button from "@/components/ui/Button";

import { generateReceiptPDF } from "@/lib/generateReceiptPDF";

interface ReceiptItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface ReceiptActionsProps {
  orderNumber: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: ReceiptItem[];
  onContinueShopping: () => void;
}

export default function ReceiptActions({
  orderNumber,
  customerName,
  email,
  phone,
  address,
  items,
  onContinueShopping,
}: ReceiptActionsProps) {
  function handleDownloadReceipt() {
    generateReceiptPDF({
      orderNumber,
      customerName,
      email,
      phone,
      address,
      items,
    });
  }

  function handlePrintReceipt() {
    window.print();
  }

  return (
    <div className="mt-10 flex flex-wrap justify-center gap-4">

      <Button
        variant="primary"
        onClick={handleDownloadReceipt}
      >
        📄 Download Receipt
      </Button>

      <Button
        variant="secondary"
        onClick={handlePrintReceipt}
      >
        🖨 Print Receipt
      </Button>

      <Button
        variant="success"
        onClick={onContinueShopping}
      >
        Continue Shopping
      </Button>

    </div>
  );
}