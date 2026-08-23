"use client";

import Button from "@/components/ui/Button";

import { generateReceiptPDF } from "@/lib/generateReceiptPDF";

interface ReceiptItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface ProfileReceiptActionsProps {
  orderNumber: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: ReceiptItem[];
}

export default function ProfileReceiptActions({
  orderNumber,
  customerName,
  email,
  phone,
  address,
  items,
}: ProfileReceiptActionsProps) {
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
    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <Button
        variant="primary"
        className="min-h-12 w-full sm:w-auto"
        onClick={handleDownloadReceipt}
      >
        📄 Download Receipt
      </Button>

      <Button
        variant="secondary"
        className="min-h-12 w-full sm:w-auto"
        onClick={handlePrintReceipt}
      >
        🖨 Print Receipt
      </Button>
    </div>
  );
}