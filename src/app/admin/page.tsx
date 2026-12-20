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
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-800 text-white">
        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/5" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-indigo-400/10" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <div className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-blue-100 backdrop-blur-sm">
            Administration
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Admin Dashboard
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-blue-100 sm:text-base lg:text-lg">
            Monitor store performance, inventory, customers, orders and revenue
            from your central administration workspace.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
            Store Overview
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Business Performance
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Live operational statistics from Aderide Industrial Solutions.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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

        <section className="mt-12">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              Store Activity
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Operations Overview
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Review recent customer orders and products requiring inventory
              attention.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RecentOrders
              orders={recentOrders}
            />

            <LowStockProducts
              products={lowStockItems}
            />
          </div>
        </section>
      </section>
    </main>
  );
}