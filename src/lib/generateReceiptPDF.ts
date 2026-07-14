import jsPDF from "jspdf";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";
import { SITE } from "@/lib/site";

interface ReceiptItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface ReceiptData {
  orderNumber: number;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  items: ReceiptItem[];
}

export function generateReceiptPDF({
  orderNumber,
  customerName,
  email,
  phone,
  address,
  items,
}: ReceiptData) {
  const pdf = new jsPDF();

  const pageWidth = pdf.internal.pageSize.getWidth();

  let y = 20;

  // ====================================
  // HEADER
  // ====================================

  pdf.setFillColor(22, 163, 74);

  pdf.rect(0, 0, pageWidth, 30, "F");

  pdf.setTextColor(255);

  pdf.setFont("helvetica", "bold");

  pdf.setFontSize(22);

  pdf.text(
    SITE.name.toUpperCase(),
    pageWidth / 2,
    15,
    {
      align: "center",
    }
  );

  pdf.setFontSize(11);

  pdf.text(
    "Official Payment Receipt",
    pageWidth / 2,
    23,
    {
      align: "center",
    }
  );

  pdf.setTextColor(0);

  y = 42;

  // ====================================
  // RECEIPT INFO
  // ====================================

  pdf.setFontSize(17);

  pdf.setFont("helvetica", "bold");

  pdf.text("PAYMENT RECEIPT", 15, y);

  y += 12;

  pdf.setFontSize(11);

  pdf.setFont("helvetica", "normal");

  pdf.text(
    `Receipt No: #${orderNumber}`,
    15,
    y
  );

  pdf.text(
    `Date: ${formatDate(new Date())}`,
    120,
    y
  );

  y += 15;

  // ====================================
  // CUSTOMER
  // ====================================

  pdf.setFont("helvetica", "bold");

  pdf.text("Customer Information", 15, y);

  y += 8;

  pdf.setFont("helvetica", "normal");

  pdf.text(`Name: ${customerName}`, 15, y);

  y += 7;

  pdf.text(`Email: ${email}`, 15, y);

  y += 7;

  pdf.text(`Phone: ${phone}`, 15, y);

  y += 7;

  pdf.text(`Address: ${address}`, 15, y);

  y += 15;

  // ====================================
  // TABLE HEADER
  // ====================================

  pdf.setFillColor(230, 230, 230);

  pdf.rect(15, y - 6, 180, 8, "F");

  pdf.setFont("helvetica", "bold");

  pdf.text("Item", 18, y);

  pdf.text("Qty", 120, y);

  pdf.text("Price", 145, y);

  pdf.text("Subtotal", 172, y);

  y += 10;

  let grandTotal = 0;

  pdf.setFont("helvetica", "normal");

  items.forEach((item) => {
    const subtotal =
      item.price * item.quantity;

    grandTotal += subtotal;

    pdf.text(item.name, 18, y);

    pdf.text(
      item.quantity.toString(),
      120,
      y
    );

    pdf.text(
      formatCurrency(item.price),
      145,
      y,
      {
        align: "right",
      }
    );

    pdf.text(
      formatCurrency(subtotal),
      195,
      y,
      {
        align: "right",
      }
    );

    y += 9;
  });

  // ====================================
  // TOTAL
  // ====================================

  y += 10;

  pdf.setDrawColor(150);

  pdf.line(15, y, 195, y);

  y += 10;

  pdf.setFont("helvetica", "bold");

  pdf.setFontSize(14);

  pdf.text(
    "Grand Total",
    130,
    y
  );

  pdf.text(
    formatCurrency(grandTotal),
    195,
    y,
    {
      align: "right",
    }
  );

  // ====================================
  // FOOTER
  // ====================================

  y += 25;

  pdf.setFontSize(10);

  pdf.setFont("helvetica", "italic");

  pdf.text(
    `Thank you for shopping with ${SITE.name}.`,
    pageWidth / 2,
    y,
    {
      align: "center",
    }
  );

  y += 6;

  pdf.text(
    "This receipt serves as proof of payment.",
    pageWidth / 2,
    y,
    {
      align: "center",
    }
  );

  pdf.save(
    `Receipt-${orderNumber}.pdf`
  );
}