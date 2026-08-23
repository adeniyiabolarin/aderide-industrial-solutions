import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";
import CustomerAssignmentForm from "@/components/admin/CustomerAssignmentForm";

interface AdminCustomerPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminCustomerPage({
  params,
}: AdminCustomerPageProps) {
  await requireAdmin();

  const { id } = await params;

  const customerId = Number(id);

  if (!Number.isInteger(customerId) || customerId <= 0) {
    notFound();
  }

  /*
   * Retrieve the selected registered customer.
   *
   * The current order model does not have a direct relation
   * with the user model, so existing orders continue to be
   * associated with customers by email.
   */
  const customer = await prisma.user.findUnique({
    where: {
      id: customerId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,

      customerAssignments: {
        where: {
          active: true,
        },
        select: {
          id: true,
          createdAt: true,

          admin: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        take: 1,
      },
    },
  });

  if (!customer || customer.role !== "USER") {
    notFound();
  }

  /*
   * Retrieve all administrators who can be assigned
   * responsibility for this customer.
   */
  const administrators = await prisma.user.findMany({
    where: {
      role: "ADMIN",
    },
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  const currentAssignment =
    customer.customerAssignments[0] ?? null;

  const currentAdminId =
    currentAssignment?.admin.id ?? null;

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6">
        <Link
          href="/admin/customers"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Customers
        </Link>
      </div>

      <SectionTitle
        title="Customer Management"
        subtitle="Assign this customer to an administrator responsible for follow-up and communication."
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <Card>
          <h2 className="mb-6 text-2xl font-bold">
            Customer Information
          </h2>

          <div className="space-y-5">
            <div>
              <p className="text-sm text-gray-500">
                Name
              </p>

              <p className="mt-1 font-semibold">
                {customer.name}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Email
              </p>

              <p className="mt-1 break-all font-semibold">
                {customer.email}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Registration Date
              </p>

              <p className="mt-1 font-semibold">
                {formatDate(customer.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Account Type
              </p>

              <div className="mt-1">
                <Badge variant="gray">
                  {customer.role}
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-6 text-2xl font-bold">
            Customer Assignment
          </h2>

          {currentAssignment ? (
            <div className="rounded-xl border bg-gray-50 p-5">
              <p className="text-sm text-gray-500">
                Currently Assigned Administrator
              </p>

              <p className="mt-2 text-lg font-bold">
                {currentAssignment.admin.name}
              </p>

              <p className="mt-1 break-all text-sm text-gray-600">
                {currentAssignment.admin.email}
              </p>

              <p className="mt-4 text-xs text-gray-500">
                Assigned on{" "}
                {formatDate(
                  currentAssignment.createdAt
                )}
              </p>

              <div className="mt-4">
                <Badge variant="success">
                  ACTIVE ASSIGNMENT
                </Badge>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-5">
              <p className="font-semibold text-gray-700">
                No administrator assigned.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Assign an administrator to begin the
                customer follow-up workflow.
              </p>
            </div>
          )}

          <div className="mt-6">
            <CustomerAssignmentForm
              customerId={customer.id}
              administrators={administrators}
              currentAdminId={currentAdminId}
            />
          </div>
        </Card>
      </div>
    </main>
  );
}