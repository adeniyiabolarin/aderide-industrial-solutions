"use client";

import { useState } from "react";

import { toast } from "sonner";

import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/checkoutContext";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import SectionTitle from "@/components/ui/SectionTitle";

import { formatCurrency } from "@/lib/formatCurrency";
import { SITE } from "@/lib/site";

export default function CheckoutPage() {
  const { cartItems } = useCart();

  const {
    setCheckoutData,
    setOrderItems,
  } = useCheckout();

  const [customer, setCustomer] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [address, setAddress] =
    useState("");

  const [city, setCity] =
    useState("");

  const [state, setState] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const totalPrice = cartItems.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
    0
  );

  async function handleCheckout() {
    if (
      !customer ||
      !email ||
      !phone ||
      !address ||
      !city ||
      !state
    ) {
      toast.warning("Please fill in all fields.");
      return;
    }

    setLoading(true);

    try {
      const checkoutData = {
        name: customer,
        email,
        phone,
        address: `${address}, ${city}, ${state}`,
      };

      setCheckoutData(checkoutData);
      setOrderItems(cartItems);

      localStorage.setItem(
        "checkoutData",
        JSON.stringify(checkoutData)
      );

      localStorage.setItem(
        "orderItems",
        JSON.stringify(cartItems)
      );

      // =====================================
      // STEP 1 - INITIALIZE PAYSTACK
      // =====================================

      const paymentResponse =
        await fetch(
          "/api/paystack/initialize",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              customer,
              phone,
              address,
              city,
              state,
              items: cartItems.map(
                (item) => ({
                  id: item.id,
                  quantity:
                    item.quantity,
                })
              ),
            }),
          }
        );

      const paymentData =
        await paymentResponse.json();

      if (
        !paymentResponse.ok ||
        !paymentData.success
      ) {
        throw new Error(
          paymentData.message ??
            "Unable to initialize payment."
        );
      }

      // =====================================
      // STEP 2 - CREATE ORDER
      // =====================================

      const orderResponse =
        await fetch("/api/orders", {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            customer,
            phone,
            address,
            city,
            state,
            paymentReference:
              paymentData.reference,
            items: cartItems.map(
              (item) => ({
                id: item.id,
                quantity:
                  item.quantity,
              })
            ),
          }),
        });

      const orderData =
        await orderResponse.json();

      if (
        !orderResponse.ok ||
        !orderData.success
      ) {
        throw new Error(
          orderData.message ??
            "Unable to create order."
        );
      }

      // =====================================
      // STEP 3 - GO TO PAYSTACK
      // =====================================

      window.location.href =
        paymentData.authorization_url;
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error(
          "Something went wrong."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title="Secure Checkout"
        subtitle={`Complete your ${SITE.name} order with confidence.`}
        className="text-slate-900"
      />

      <div className="grid gap-10 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-2 text-2xl font-bold text-gray-800">
            Customer Information
          </h2>

          <p className="mb-8 text-gray-600">
            Please provide accurate delivery details so
            your order can be processed and delivered
            without delay.
          </p>

          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Full Name">
              <Input
                value={customer}
                onChange={(e) =>
                  setCustomer(
                    e.target.value
                  )
                }
                placeholder="John Doe"
              />
            </FormField>

            <FormField label="Email">
              <Input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                placeholder="example@email.com"
              />
            </FormField>

            <FormField label="Phone Number">
              <Input
                value={phone}
                onChange={(e) =>
                  setPhone(
                    e.target.value
                  )
                }
                placeholder="08012345678"
              />
            </FormField>

            <FormField label="City">
              <Input
                value={city}
                onChange={(e) =>
                  setCity(
                    e.target.value
                  )
                }
                placeholder="Lagos"
              />
            </FormField>
          </div>

          <div className="mt-5">
            <FormField label="Delivery Address">
              <Input
                value={address}
                onChange={(e) =>
                  setAddress(
                    e.target.value
                  )
                }
                placeholder="Street Address"
              />
            </FormField>
          </div>

          <div className="mt-5">
            <FormField label="State">
              <Input
                value={state}
                onChange={(e) =>
                  setState(
                    e.target.value
                  )
                }
                placeholder="Lagos State"
              />
            </FormField>
          </div>

          <p className="mt-6 text-sm text-gray-500">
            🔒 Payments are securely processed through
            Paystack using encrypted transactions.
          </p>

          <div className="mt-8">
            <Button
              variant="success"
              onClick={
                handleCheckout
              }
              disabled={loading}
            >
              {loading
                ? "Redirecting to Paystack..."
                : "Proceed to Secure Payment"}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="mb-8 text-2xl font-bold text-gray-800">
            Order Summary
          </h2>

          {cartItems.length === 0 ? (
            <EmptyState
              title="Cart Empty"
              description="Add products before checking out."
            />
          ) : (
            <>
              {cartItems.map(
                (item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b py-4"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {item.name}
                      </p>

                      <p className="text-sm text-gray-500">
                        {formatCurrency(
                          item.price
                        )} × {item.quantity}
                      </p>
                    </div>

                    <p className="font-bold text-gray-800">
                      {formatCurrency(
                        item.price *
                          item.quantity
                      )}
                    </p>
                  </div>
                )
              )}

              <div className="mt-8 flex justify-between text-2xl font-extrabold text-gray-800">
                <span>Total</span>

                <span className="text-green-700">
                  {formatCurrency(
                    totalPrice
                  )}
                </span>
              </div>
            </>
          )}
        </Card>
      </div>
    </main>
  );
}