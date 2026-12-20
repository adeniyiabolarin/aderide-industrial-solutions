import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";
import EmailReplyForm from "@/components/admin/EmailReplyForm";
import WhatsAppReplyForm from "@/components/admin/WhatsAppReplyForm";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AdminContactMessageDetailPage({ params }: Props) {
  await requireAdmin();

  const { id } = await params;
  const messageId = Number(id);

  const message = await prisma.contactmessage.findUnique({
    where: { id: messageId },
    include: {
      replies: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          channel: true,
          subject: true,
          recipientNumber: true,
          message: true,
          status: true,
          createdAt: true,
          admin: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!message) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <Link
          href="/admin/contacts"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Back to Contact Inbox
        </Link>
      </div>

      <SectionTitle
        title="Visitor Message"
        subtitle="Original visitor submission and follow-up details."
      />

      <div className="mt-8 space-y-6">
        <Card>
          <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>

          <div className="mt-4 space-y-2 text-gray-700">
            <p>
              <span className="font-medium">Name:</span> {message.name}
            </p>
            <p>
              <span className="font-medium">Email:</span> {message.email}
            </p>
            <p>
              <span className="font-medium">WhatsApp:</span>{" "}
              {message.whatsapp ?? "Not provided"}
            </p>
            <p>
              <span className="font-medium">Submitted:</span>{" "}
              {new Date(message.createdAt).toLocaleString()}
            </p>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-semibold text-gray-900">Message</h2>

          <p className="mt-4 text-sm text-gray-500">Subject</p>
          <p className="mt-1 text-lg font-medium text-gray-900">{message.subject}</p>

          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <p className="whitespace-pre-wrap text-gray-800">{message.message}</p>
          </div>
        </Card>

        {message.whatsapp ? (
          <WhatsAppReplyForm
            contactId={message.id}
            recipientNumber={message.whatsapp}
            defaultMessage={`Hello ${message.name}, thank you for contacting Aderide Industrial Solutions.`}
          />
        ) : null}

        {message.email ? (
          <EmailReplyForm
            recipientEmail={message.email}
            defaultSubject={message.subject ? `Re: ${message.subject}` : "Re: Your Aderide Industrial Solutions inquiry"}
            endpoint="/api/admin/contacts/reply"
            payload={{ contactId: message.id }}
          />
        ) : null}

        {message.replies.length > 0 && (
          <Card>
            <h2 className="text-xl font-semibold text-gray-900">Reply History</h2>

            <div className="mt-4 space-y-4">
              {message.replies.map((reply) => {
                const isWhatsApp = reply.channel === "WHATSAPP";

                return (
                  <div
                    key={reply.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-gray-800">
                          {isWhatsApp ? "WHATSAPP" : reply.subject ?? "Email"}
                        </p>
                        {isWhatsApp ? (
                          <p className="text-xs text-gray-500">
                            Recipient: {reply.recipientNumber ?? "Unknown"}
                          </p>
                        ) : null}
                        <p className="text-xs text-gray-500">
                          Sent by {reply.admin?.name ?? "Admin"} on {new Date(reply.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <span className="rounded-full bg-gray-200 px-2 py-1 text-xs font-semibold uppercase tracking-wide text-gray-700">
                        {reply.status}
                      </span>
                    </div>

                    {isWhatsApp ? (
                      <p className="mt-3 whitespace-pre-wrap text-gray-700">{reply.message}</p>
                    ) : (
                      <p className="mt-3 whitespace-pre-wrap text-gray-700">{reply.message}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </main>
  );
}
