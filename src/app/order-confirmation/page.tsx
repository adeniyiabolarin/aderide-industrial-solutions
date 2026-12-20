"use client";

import {
  Suspense,
  useEffect,
  useState,
} from "react";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import EmptyState from "@/components/ui/EmptyState";
import Loading from "@/components/ui/Loading";
import { buildEmailQuoteUrl, buildWhatsAppQuoteUrl } from "@/lib/orderMessage";
import OrderReceipt from "@/components/receipt/OrderReceipt";
import ReceiptActions from "@/components/receipt/ReceiptActions";

interface ReceiptOrder {
  id: number;
  status: string;
  createdAt: string;
  customer: string;
  email: string;
  phone: string | null;
  deliveryAddress: string | null;
  city: string | null;
  state: string | null;
  totalPrice: number;
  orderitem: {
    id: number;
    quantity: number;
    price: number;
    product: {
      name: string;
    };
  }[];
}

function OrderConfirmationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [order, setOrder] =
    useState<ReceiptOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const rawOrderId = searchParams.get("orderId");
  const orderId = Number(rawOrderId);
  const invalidOrderId =
    !Number.isSafeInteger(orderId) || orderId <= 0;

  useEffect(() => {
    if (invalidOrderId) {
      return;
    }

    const controller = new AbortController();

    async function loadOrder() {
      try {
        const response = await fetch(
          `/api/orders/user?orderId=${orderId}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          setNotFound(true);
          return;
        }

        const persistedOrder =
          (await response.json()) as ReceiptOrder;

        setOrder(persistedOrder);
      } catch (error) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }

        setNotFound(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => controller.abort();
  }, [invalidOrderId, orderId, router]);

  if (invalidOrderId) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <EmptyState
          icon="🛒"
          title="Order Not Found"
          description="This order confirmation is unavailable."
        />
      </main>
    );
  }

  if (loading) {
    return <Loading />;
  }

  if (notFound || !order) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <EmptyState
          icon="🛒"
          title="Order Not Found"
          description="This order confirmation is unavailable."
        />
      </main>
    );
  }

  const checkoutData = {
    name: order.customer,
    email: order.email,
    phone: order.phone ?? "Not provided",
    address: [
      order.deliveryAddress,
      order.city,
      order.state,
    ]
      .filter(Boolean)
      .join(", ") || "Not provided",
  };

  const orderItems = order.orderitem.map(
    (item) => ({
      id: item.id,
      name: item.product.name,
      price: item.price,
      quantity: item.quantity,
    })
  );

  const quoteOrder = {
    orderId: order.id,
    customerName: order.customer,
    quoteEmail: order.email,
    phone: order.phone ?? "Not provided",
    deliveryAddress: checkoutData.address,
    items: orderItems.map(({ name, quantity, price }) => ({
      name,
      quantity,
      price,
    })),
    totalPrice: order.totalPrice,
  };

  const whatsAppQuoteUrl = buildWhatsAppQuoteUrl(
    quoteOrder,
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER
  );
  const emailQuoteUrl = buildEmailQuoteUrl(quoteOrder);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <OrderReceipt
        checkoutData={checkoutData}
        orderItems={orderItems}
        orderNumber={order.id}
        orderStatus={order.status}
        orderDate={order.createdAt}
        totalPrice={order.totalPrice}
      />

      {order.status === "Awaiting Quote" ? (
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <a
            href={whatsAppQuoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            Send Quote via WhatsApp
          </a>
          <a
            href={emailQuoteUrl}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Email Sales Rep
          </a>
        </div>
      ) : (
        <ReceiptActions
          orderNumber={order.id}
          customerName={checkoutData.name}
          email={checkoutData.email}
          phone={checkoutData.phone}
          address={checkoutData.address}
          items={orderItems}
          onContinueShopping={() => router.push("/")}
        />
      )}
    </main>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={<Loading />}>
      <OrderConfirmationContent />
    </Suspense>
  );
}
