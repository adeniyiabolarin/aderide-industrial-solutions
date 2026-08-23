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
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <EmptyState
          icon="🛒"
          title="Your cart is empty"
          description="Looks like you haven't added any products yet."
        />

        <div className="mt-8 flex justify-center">
          <Link href="/">
            <Button className="min-h-12 w-auto px-6">Continue Shopping</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-700">Shopping bag</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Shopping Cart</h1>
        <p className="mt-2 text-base text-slate-600">Review your selected items before checkout.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.55fr_0.85fr]">
        <div className="space-y-5">
          {cartItems.map((item) => (
            <Card
              key={item.id}
              className="flex flex-col gap-5 border-slate-200 p-4 shadow-sm md:flex-row md:items-center md:justify-between md:p-5"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-700">
                  🛍️
                </div>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">{item.name}</h2>
                  <p className="mt-2 text-base font-semibold text-blue-700">{formatCurrency(item.price)}</p>
                  <p className="mt-2 text-sm text-slate-600">Quantity: <span className="font-semibold text-slate-800">{item.quantity}</span></p>
                  <p className="mt-4 text-xl font-black text-emerald-700">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 md:flex-col md:items-end">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-11 w-11 rounded-lg border-0 p-0 text-2xl shadow-none"
                    disabled={item.quantity <= 1}
                    onClick={() => decreaseQuantity(item.id)}
                  >
                    −
                  </Button>

                  <div className="flex h-11 min-w-[64px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                    <span className="text-base font-bold text-slate-900">{item.quantity}</span>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    className="h-11 w-11 rounded-lg border-0 p-0 text-2xl shadow-none"
                    onClick={() => increaseQuantity(item.id)}
                  >
                    +
                  </Button>
                </div>

                <Button
                  variant="danger"
                  className="min-h-10 px-4"
                  onClick={() => handleRemove(item.id, item.name)}
                >
                  Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Card className="h-fit border-slate-200 bg-slate-50 shadow-sm">
          <h2 className="text-2xl font-bold text-slate-900">Order summary</h2>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Items</span>
              <span className="font-semibold text-slate-800">{cartItems.length}</span>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-lg font-semibold text-slate-800">Total</span>
              <span className="text-2xl font-black text-emerald-700">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <Link href="/checkout">
              <Button variant="primary" className="w-full min-h-12">
                Proceed to Checkout
              </Button>
            </Link>

            <Button variant="secondary" className="w-full min-h-12" onClick={clearCart}>
              Clear Cart
            </Button>

            <Link href="/">
              <Button variant="outline" className="w-full min-h-12">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </main>
  );
}