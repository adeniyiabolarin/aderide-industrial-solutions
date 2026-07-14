import jsPDF from "jspdf";

import { SITE } from "@/lib/site";

interface ReceiptItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface ReceiptData {
  orderNumber: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  orderDate: string;
  items: ReceiptItem[];
}

export function downloadReceipt({
  orderNumber,
  customerName,
  customerEmail,
  customerPhone,
  customerAddress,
  orderDate,
  items,
}: ReceiptData) {
  const pdf = new jsPDF();

  let y = 20;

  pdf.setFontSize(22);

  pdf.text(
    SITE.name.toUpperCase(),
    105,
    y,
    {
      align: "center",
    }
  );

  y += 12;

  pdf.setFontSize(16);

  pdf.text(
    "Payment Receipt",
    105,
    y,
    {
      align: "center",
    }
  );

  y += 20;

  pdf.setFontSize(12);

  pdf.text(
    `Order Number: #${orderNumber}`,
    15,
    y
  );

  y += 8;

  pdf.text(
    `Order Date: ${orderDate}`,
    15,
    y
  );

  y += 8;

  pdf.text(
    `Customer: ${customerName}`,
    15,
    y
  );

  y += 8;

  pdf.text(
    `Email: ${customerEmail}`,
    15,
    y
  );

  y += 8;

  pdf.text(
    `Phone: ${customerPhone}`,
    15,
    y
  );

  y += 8;

  pdf.text(
    `Address: ${customerAddress}`,
    15,
    y
  );

  y += 18;

  pdf.setFontSize(15);

  pdf.text(
    "Items Purchased",
    15,
    y
  );

  y += 10;

  pdf.setFontSize(11);

  let grandTotal = 0;

  items.forEach((item) => {
    const subtotal =
      item.price * item.quantity;

    grandTotal += subtotal;

    pdf.text(item.name, 15, y);

    pdf.text(
      `${item.quantity} x ₦${item.price.toLocaleString()}`,
      110,
      y
    );

    pdf.text(
      `₦${subtotal.toLocaleString()}`,
      175,
      y,
      {
        align: "right",
      }
    );

    y += 8;

    if (y > 270) {
      pdf.addPage();
      y = 20;
    }
  });

  y += 10;

  pdf.setFontSize(14);

  pdf.text(
    `Grand Total: ₦${grandTotal.toLocaleString()}`,
    15,
    y
  );

  y += 20;

  pdf.setFontSize(11);

  pdf.text(
    `Thank you for shopping with ${SITE.name}.`,
    105,
    y,
    {
      align: "center",
    }
  );

  pdf.save(
    `Receipt-${orderNumber}.pdf`
  );
}