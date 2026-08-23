import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";

interface OrderSummary {
  orderCount: number;
  totalSpent: number;
  lastOrderDate: Date | null;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
  }).format(date);
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

function buildOrderSummary(
  orders: {
    email: string;
    totalPrice: number;
    createdAt: Date;
  }[]
): Map<string, OrderSummary> {
  const summaryByEmail = new Map<
    string,
    OrderSummary
  >();

  for (const order of orders) {
    const email = order.email.trim().toLowerCase();

    const summary = summaryByEmail.get(email);

    if (!summary) {
      summaryByEmail.set(email, {
        orderCount: 1,
        totalSpent: order.totalPrice,
        lastOrderDate: order.createdAt,
      });

      continue;
    }

    summary.orderCount += 1;
    summary.totalSpent += order.totalPrice;

    if (
      !summary.lastOrderDate ||
      order.createdAt > summary.lastOrderDate
    ) {
      summary.lastOrderDate = order.createdAt;
    }
  }

  return summaryByEmail;
}

export default async function AdminCustomersPage() {
  await requireAdmin();

  /*
   * The current SofyCart schema identifies registered customers
   * through the `user` model with role = "USER".
   *
   * The current `order` model does not contain a direct relation
   * to `user`, so existing purchase history is matched by email.
   *
   * Both queries are executed in parallel to avoid unnecessary
   * sequential database operations.
   */

  const [users, orders] = await Promise.all([
    prisma.user.findMany({
      where: {
        role: "USER",
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    }),

    prisma.order.findMany({
      select: {
        email: true,
        totalPrice: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  /*
   * Create one in-memory order summary per customer email.
   *
   * This deliberately avoids performing a database query inside
   * the users.map() loop, preventing an N+1 query pattern.
   */

  const orderSummaryByEmail =
    buildOrderSummary(orders);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title="Manage Customers"
        subtitle="View registered customers, purchase activity, and customer engagement information."
        className="text-slate-900"
      />

      <Card className="mt-8 overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-100">
              <tr className="border-b border-slate-200">
                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Customer
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Email
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Registered
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Orders
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Total Spent
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Last Purchase
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Customer Status
                </th>

                <th className="whitespace-nowrap px-5 py-4 text-center text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const summary =
                    orderSummaryByEmail.get(
                      user.email.trim().toLowerCase()
                    );

                  const orderCount =
                    summary?.orderCount ?? 0;

                  const totalSpent =
                    summary?.totalSpent ?? 0;

                  const lastOrderDate =
                    summary?.lastOrderDate ?? null;

                  const hasPurchased =
                    orderCount > 0;

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-slate-200 transition last:border-b-0 odd:bg-white even:bg-slate-50/60 hover:bg-blue-50/50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-900">
                        {user.name}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {user.email}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-900">
                        {orderCount}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-emerald-700">
                        {formatCurrency(totalSpent)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {lastOrderDate
                          ? formatDate(lastOrderDate)
                          : "---"}
                      </td>

                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            hasPurchased
                              ? "success"
                              : "gray"
                          }
                        >
                          {hasPurchased
                            ? "CUSTOMER"
                            : "REGISTERED"}
                        </Badge>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-center">
                        <Link
                          href={`/admin/customers/${user.id}`}
                          className="inline-flex min-h-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                        >
                          View Customer
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}