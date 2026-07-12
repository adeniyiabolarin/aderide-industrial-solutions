"use client";

import Link from "next/link";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";

import { useCart } from "@/context/CartContext";

import { formatCurrency } from "@/lib/formatCurrency";

export default function CartPage() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  function handleRemove(id: number, name: string) {
    const confirmed = window.confirm(
      `Remove "${name}" from your cart?`
    );

    if (confirmed) {
      removeFromCart(id);
    }
  }

  if (cartItems.length === 0) {
    return (
      <main className="mx-auto max-w-7xl px-6 py-10">
        <SectionTitle
          title="Shopping Cart"
          subtitle="Review your selected items before checkout."
        />

        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Looks like you haven't added any products yet."
        />

        <div className="mt-8 flex justify-center">
          <Link href="/">
            <Button className="w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <SectionTitle
        title="Shopping Cart"
        subtitle="Review your selected items before checkout."
      />

      <div className="grid gap-10 lg:grid-cols-3">

        <div className="space-y-6 lg:col-span-2">

          {cartItems.map((item) => (

            <Card
              key={item.id}
              className="flex flex-col justify-between gap-6 md:flex-row"
            >

              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {item.name}
                </h2>

                <p className="mt-2 text-lg font-semibold text-blue-600">
                  {formatCurrency(item.price)}
                </p>

                <p className="mt-3 text-gray-600">
                  Quantity:
                  <span className="ml-2 font-semibold">
                    {item.quantity}
                  </span>
                </p>

                <p className="mt-5 text-2xl font-bold text-green-700">
                  {formatCurrency(
                    item.price * item.quantity
                  )}
                </p>

                <Button
                  variant="danger"
                  className="mt-6"
                  onClick={() =>
                    handleRemove(item.id, item.name)
                  }
                >
                  🗑 Remove
                </Button>

              </div>

              <div className="flex items-center gap-3">

                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 w-11 rounded-lg p-0 text-2xl"
                  disabled={item.quantity <= 1}
                  onClick={() =>
                    decreaseQuantity(item.id)
                  }
                >
                  −
                </Button>

                <div className="flex h-11 min-w-[60px] items-center justify-center rounded-lg border border-gray-300 bg-white">

                  <span className="text-lg font-bold text-gray-900">
                    {item.quantity}
                  </span>

                </div>

                <Button
                  type="button"
                  variant="secondary"
                  className="h-11 w-11 rounded-lg p-0 text-2xl"
                  onClick={() =>
                    increaseQuantity(item.id)
                  }
                >
                  +
                </Button>

              </div>

            </Card>

          ))}

        </div>

        <Card className="sticky top-28 h-fit">

          <h2 className="mb-8 text-2xl font-bold text-gray-800">
            Order Summary
          </h2>

          <div className="mb-4 flex justify-between">

            <span className="text-gray-600">
              Items
            </span>

            <span className="font-semibold">
              {cartItems.length}
            </span>

          </div>

          <div className="mb-8 flex justify-between">

            <span className="text-xl font-bold text-gray-800">
              Total
            </span>

            <span className="text-2xl font-extrabold text-green-700">
              {formatCurrency(total)}
            </span>

          </div>

          <Link href="/checkout">
            <Button
              variant="success"
              className="w-full"
            >
              Proceed to Checkout
            </Button>
          </Link>

          <Button
            variant="secondary"
            className="mt-4 w-full"
            onClick={clearCart}
          >
            Clear Cart
          </Button>

        </Card>

      </div>

    </main>
  );
}