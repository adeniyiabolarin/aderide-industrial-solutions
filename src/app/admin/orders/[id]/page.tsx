import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import OrderCustomerInfo from "@/components/admin/OrderCustomerInfo";


import SectionTitle from "@/components/ui/SectionTitle";
import OrderStatusCard from "@/components/admin/OrderStatusCard";
import OrderItems from "@/components/admin/OrderItems";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailsPage({
  params,
}: Props) {
  const { id } = await params;

  await requireAdmin();

  const order =
    await prisma.order.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        orderitem: {
          include: {
            product: true,
          },
        },
      },
    });

  if (!order) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title={`Order #${order.id}`}
        subtitle="Customer order details and purchased products."
        className="text-slate-900"
      />

      <div className="space-y-6">
        <OrderCustomerInfo order={order} />
        <OrderItems items={order.orderitem} />
        <OrderStatusCard id={order.id} status={order.status} />
      </div>
    </main>
  );
}