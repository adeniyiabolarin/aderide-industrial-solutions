import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";

export default async function AdminContactsPage() {
  await requireAdmin();

  const messages = await prisma.contactmessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <SectionTitle
        title="Visitor Contact Inbox"
        subtitle="Recent messages submitted by unregistered visitors."
      />

      <div className="mt-8 space-y-6">
        {messages.length === 0 ? (
          <Card>
            <p className="py-8 text-center text-gray-500">No visitor messages found.</p>
          </Card>
        ) : (
          messages.map((message) => (
            <Card key={message.id}>
              <div className="flex flex-col gap-5 md:flex-row md:justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-semibold text-gray-900">{message.name}</h3>

                  <p className="mt-1 text-sm text-gray-600">
                    {message.email}
                    {message.whatsapp ? ` • ${message.whatsapp}` : ""}
                  </p>

                  <p className="mt-4 text-gray-800">
                    <strong>{message.subject}</strong>
                  </p>

                  <p className="mt-2 text-gray-600">
                    {message.message.length > 220
                      ? `${message.message.slice(0, 220)}...`
                      : message.message}
                  </p>
                </div>

                <div className="md:text-right">
                  <p className="text-sm text-gray-500">
                    {new Date(message.createdAt).toLocaleString()}
                  </p>

                  <div className="mt-4">
                    <Link
                      href={`/admin/contacts/${message.id}`}
                      className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      View
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
