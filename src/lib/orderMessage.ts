import { formatCurrency } from "@/lib/formatCurrency";

export interface QuoteOrderMessageItem {
  name: string;
  quantity: number;
  price: number;
}

export interface QuoteOrderMessage {
  orderId: number;
  customerName: string;
  quoteEmail: string;
  phone: string;
  deliveryAddress: string;
  items: QuoteOrderMessageItem[];
  totalPrice: number;
}

const DEFAULT_WHATSAPP_NUMBER = "2347060592703";
const DEFAULT_SALES_EMAIL = "sales.aderidesupplies@gmail.com";

function formatOrderMessage(order: QuoteOrderMessage) {
  const itemLines = order.items.map(
    (item) =>
      `- ${item.name}: ${item.quantity} x ${formatCurrency(item.price)} = ${formatCurrency(item.quantity * item.price)}`
  );

  return [
    `Quote request for order #${order.orderId}`,
    `Customer: ${order.customerName}`,
    `Quote email: ${order.quoteEmail}`,
    `Phone: ${order.phone}`,
    `Delivery address: ${order.deliveryAddress}`,
    "Items:",
    ...itemLines,
    `Total: ${formatCurrency(order.totalPrice)}`,
  ].join("\n");
}

function normalizeWhatsAppNumber(phone: string) {
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("234")) {
    return `234${digits.slice(3).replace(/^0+/, "")}`;
  }

  if (digits.startsWith("0")) {
    return `234${digits.replace(/^0+/, "")}`;
  }

  if (digits.length === 10) {
    return `234${digits}`;
  }

  return digits.replace(/^0+/, "");
}

export function buildWhatsAppQuoteUrl(
  order: QuoteOrderMessage,
  phone?: string
) {
  const defaultNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER;
  const recipient =
    normalizeWhatsAppNumber(phone?.trim() || defaultNumber) ||
    DEFAULT_WHATSAPP_NUMBER;

  return `https://wa.me/${recipient}?text=${encodeURIComponent(formatOrderMessage(order))}`;
}

export function buildEmailQuoteUrl(
  order: QuoteOrderMessage,
  toEmail = DEFAULT_SALES_EMAIL
) {
  const recipient = toEmail.trim() || DEFAULT_SALES_EMAIL;
  const subject = `Quote request for order #${order.orderId}`;

  return `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(formatOrderMessage(order))}`;
}
