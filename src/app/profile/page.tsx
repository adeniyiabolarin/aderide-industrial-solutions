"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import Loading from "@/components/ui/Loading";
import SectionTitle from "@/components/ui/SectionTitle";

import ProfileReceiptActions from "@/components/profile/ProfileReceiptActions";

import { formatCurrency } from "@/lib/formatCurrency";
import { formatDate } from "@/lib/formatDate";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;
  product: {
    name: string;
  };
}

interface Order {
  id: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  customer: string;
  email: string;
  orderitem: OrderItem[];
}

export default function ProfilePage() {
  const { user, loading } = useAuth();

  const router = useRouter();

  const [orders, setOrders] =
    useState<Order[]>([]);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.push("/login");
      return;
    }

    async function loadOrders() {
      try {
        const response = await fetch(
          `/api/orders/user?email=${user!.email}`
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load orders."
          );
        }

        const data =
          await response.json();

        setOrders(data);
      } catch (error) {
        console.error(error);
      }
    }

    loadOrders();
  }, [
    loading,
    user,
    router,
  ]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <Loading message="Loading Profile..." />
      </main>
    );
  }

  if (!user) return null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">

      <SectionTitle
        title="My Profile"
        subtitle="Manage your account and view your orders."
      />

      <Card className="mb-12">

        <div className="flex flex-col gap-6 md:flex-row md:items-center">

          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-4xl font-bold text-white">

            {user.name.charAt(0).toUpperCase()}

          </div>

          <div>

            <h2 className="text-3xl font-bold text-gray-800">
              {user.name}
            </h2>

            <p className="mt-2 text-gray-500">
              {user.email}
            </p>

            <div className="mt-4">

              <Badge variant="primary">
                Customer Account
              </Badge>

            </div>

          </div>

        </div>

      </Card>

      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

        <h2 className="text-3xl font-bold text-gray-800">
          My Orders
        </h2>

        <Badge variant="primary">
          {orders.length} Orders
        </Badge>

      </div>

      {orders.length === 0 ? (

        <EmptyState
          icon="📦"
          title="No Orders Yet"
          description="Your orders will appear here after you complete your first purchase."
        />

      ) : (

        <div className="space-y-6">

          {orders.map((order) => (

            <Card
              key={order.id}
              className="space-y-6"
            >

              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

                <div>

                  <h3 className="text-2xl font-bold text-gray-800">
                    Order #{order.id}
                  </h3>

                  <p className="mt-2 text-gray-500">
                    {formatDate(
                      order.createdAt
                    )}
                  </p>

                </div>

                <div className="text-left md:text-right">

                  <p className="text-2xl font-extrabold text-green-700">
                    {formatCurrency(
                      order.totalPrice
                    )}
                  </p>

                  <div className="mt-3">

                    <Badge
                      variant={
                        order.status === "Paid"
                          ? "success"
                          : "warning"
                      }
                    >
                      {order.status}
                    </Badge>

                  </div>

                </div>

              </div>

              {order.status === "Paid" && (

                <ProfileReceiptActions
                  orderNumber={order.id}
                  customerName={order.customer}
                  email={order.email}
                  phone="N/A"
                  address="N/A"
                  items={order.orderitem.map(
                    (item) => ({
                      id: item.id,
                      name:
                        item.product.name,
                      quantity:
                        item.quantity,
                      price:
                        item.price,
                    })
                  )}
                />

              )}

            </Card>

          ))}

        </div>

      )}

    </main>
  );
}