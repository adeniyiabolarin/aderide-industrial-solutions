import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { formatCurrency } from "@/lib/formatCurrency";

import DashboardStatCard from "@/components/admin/DashboardStatCard";
import QuickActions from "@/components/admin/QuickActions";
import RecentOrders from "@/components/admin/RecentOrders";
import LowStockProducts from "@/components/admin/LowStockProducts";

export default async function AdminDashboard() {
  await requireAdmin();

  const [
    totalProducts,
    totalOrders,
    totalCustomers,
    pendingOrders,
    revenue,
    inventory,
    lowStockProducts,
    recentOrders,
    lowStockItems,
  ] = await Promise.all([
    prisma.product.count(),

    prisma.order.count(),

    prisma.user.count(),

    prisma.order.count({
      where: {
        status: "Pending",
      },
    }),

    prisma.order.aggregate({
      _sum: {
        totalPrice: true,
      },
    }),

    prisma.product.aggregate({
      _sum: {
        stock: true,
      },
    }),

    prisma.product.count({
      where: {
        stock: {
          lte: 5,
        },
      },
    }),

    prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 5,
    }),

    prisma.product.findMany({
      where: {
        stock: {
          lte: 5,
        },
      },
      orderBy: {
        stock: "asc",
      },
      take: 5,
    }),
  ]);

  const totalRevenue =
    revenue._sum.totalPrice ?? 0;

  const totalInventory =
    inventory._sum.stock ?? 0;

  return (
    <main className="min-h-screen bg-gray-100">

      <section className="bg-gradient-to-r from-blue-700 to-indigo-700 text-white">

        <div className="mx-auto max-w-7xl px-8 py-12">

          <p className="text-sm uppercase tracking-[4px] text-blue-200">
            Administration
          </p>

          <h1 className="mt-2 text-5xl font-extrabold">
            Admin Dashboard
          </h1>

          <p className="mt-4 text-lg text-blue-100">
            Welcome back. Here&apos;s what&apos;s happening in your store.
          </p>

        </div>

      </section>

      <section className="mx-auto max-w-7xl px-8 py-10">

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-7">

          <DashboardStatCard
            emoji="📦"
            title="Products"
            value={totalProducts}
            color="text-blue-700"
          />

          <DashboardStatCard
            emoji="📚"
            title="Inventory"
            value={totalInventory}
            color="text-cyan-700"
          />

          <DashboardStatCard
            emoji="⚠️"
            title="Low Stock"
            value={lowStockProducts}
            color="text-red-600"
          />

          <DashboardStatCard
            emoji="🛒"
            title="Orders"
            value={totalOrders}
            color="text-green-700"
          />

          <DashboardStatCard
            emoji="👥"
            title="Customers"
            value={totalCustomers}
            color="text-purple-700"
          />

          <DashboardStatCard
            emoji="💰"
            title="Revenue"
            value={formatCurrency(totalRevenue)}
            color="text-emerald-700"
          />

          <DashboardStatCard
            emoji="⏳"
            title="Pending"
            value={pendingOrders}
            color="text-orange-600"
          />

        </div>

        <QuickActions />

        <div className="mt-12 grid gap-8 lg:grid-cols-2">

          <RecentOrders
            orders={recentOrders}
          />

          <LowStockProducts
            products={lowStockItems}
          />

        </div>

      </section>

    </main>
  );
}