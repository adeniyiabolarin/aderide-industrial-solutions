import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import OrdersFilter from "@/components/admin/OrdersFilter";
import OrdersTable from "@/components/admin/OrdersTable";

import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";

interface AdminOrdersPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    sort?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  await requireAdmin();

  const params = await searchParams;

  const search =
    params.search?.trim() ?? "";

  const status =
    params.status ?? "";

  const sort =
    params.sort === "asc"
      ? "asc"
      : "desc";

  const orders =
    await prisma.order.findMany({
      where: {
        AND: [
          status
            ? {
                status,
              }
            : {},

          search
            ? {
                OR: [
                  {
                    customer: {
                      contains: search,
                    },
                  },

                  {
                    email: {
                      contains: search,
                    },
                  },

                  {
                    paymentReference: {
                      contains: search,
                    },
                  },
                ],
              }
            : {},
        ],
      },

      include: {
        orderitem: true,
      },

      orderBy: {
        createdAt: sort,
      },
    });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title="Orders Dashboard"
        subtitle="View and manage customer orders."
        className="text-slate-900"
      />

      <OrdersFilter
        search={search}
        status={status}
        sort={sort}
      />

      {orders.length === 0 ? (

        <EmptyState
          icon="📦"
          title="No Orders Found"
          description="No orders match your current filters."
        />

      ) : (

        <OrdersTable
          orders={orders}
        />

      )}

    </main>
  );
}