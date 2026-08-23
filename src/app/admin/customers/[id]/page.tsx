import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";

import CustomerAssignmentForm from "@/components/admin/CustomerAssignmentForm";
import CustomerCommunicationForm from "@/components/admin/CustomerCommunicationForm";
import CustomerCommunicationHistory from "@/components/admin/CustomerCommunicationHistory";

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
   * Retrieve the selected registered customer together
   * with the currently active administrator assignment
   * and the customer's communication history.
   *
   * A customer is represented by a USER in the current
   * SofyCart authentication/data model.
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

      customerCommunications: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          channel: true,
          subject: true,
          message: true,
          status: true,
          createdAt: true,
        },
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
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          href="/admin/customers"
          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 transition hover:text-blue-800 hover:underline"
        >
          ← Back to Customers
        </Link>
      </div>

      <SectionTitle
        title="Customer Management"
        subtitle="Manage customer responsibility, communication, and follow-up."
        className="text-slate-900"
      />

      <div className="mt-8 space-y-8">
        {/* Customer information */}
        <Card className="border border-slate-200 p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Customer Information
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Registered account information for this customer.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Name
              </p>

              <p className="mt-2 font-semibold text-slate-900">
                {customer.name}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Email
              </p>

              <p className="mt-2 break-all font-semibold text-slate-900">
                {customer.email}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Registration Date
              </p>

              <p className="mt-2 font-semibold text-slate-900">
                {formatDate(customer.createdAt)}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                Account Type
              </p>

              <div className="mt-2">
                <Badge variant="gray">
                  {customer.role}
                </Badge>
              </div>
            </div>
          </div>
        </Card>

        {/* Customer assignment */}
        <Card className="border border-slate-200 p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Customer Assignment
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Assign an administrator to take responsibility for this customer.
            </p>
          </div>

          {currentAssignment ? (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
                    Responsible Administrator
                  </p>

                  <p className="mt-2 text-lg font-bold text-slate-900">
                    {currentAssignment.admin.name}
                  </p>

                  <p className="mt-1 break-all text-sm text-slate-600">
                    {currentAssignment.admin.email}
                  </p>
                </div>

                <Badge variant="success">
                  ACTIVE
                </Badge>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                Assigned on{" "}
                {formatDate(
                  currentAssignment.createdAt
                )}
              </p>
            </div>
          ) : (
            <div className="mb-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
              <p className="font-semibold text-slate-800">
                No administrator assigned.
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Assign an administrator before beginning the customer follow-up process.
              </p>
            </div>
          )}

          <CustomerAssignmentForm
            customerId={customer.id}
            administrators={administrators}
            currentAdminId={currentAdminId}
          />
        </Card>

        {/* Customer communication */}
        <Card className="border border-slate-200 p-6 shadow-sm sm:p-8">
          <div className="mb-6 border-b border-slate-200 pb-4">
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
              Customer Communication
            </h2>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Contact the customer through the selected communication channel and maintain the follow-up process.
            </p>
          </div>

          {currentAssignment ? (
            <CustomerCommunicationForm
              customerId={customer.id}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
              <p className="font-semibold text-slate-800">
                Customer communication is not available yet.
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Assign a responsible administrator before starting customer communication.
              </p>
            </div>
          )}
        </Card>

        {/* Communication history */}
        <CustomerCommunicationHistory
          communications={
            customer.customerCommunications
          }
        />
      </div>
    </main>
  );
}