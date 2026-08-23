import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

interface CustomerCommunication {
  id: number;
  channel: string;
  subject: string | null;
  message: string;
  status: string;
  createdAt: Date;
}

interface CustomerCommunicationHistoryProps {
  communications: CustomerCommunication[];
}

function getStatusVariant(
  status: string
): "success" | "warning" | "danger" | "primary" | "gray" {
  switch (status.trim().toUpperCase()) {
    case "SENT":
      return "success";

    case "PENDING":
      return "warning";

    case "FAILED":
      return "danger";

    case "PROCESSING":
      return "primary";

    default:
      return "gray";
  }
}

function formatChannel(channel: string) {
  return channel.trim().toUpperCase() === "WHATSAPP"
    ? "WhatsApp"
    : "Email";
}

function formatStatus(status: string) {
  const normalizedStatus =
    status.trim().toLowerCase();

  return (
    normalizedStatus.charAt(0).toUpperCase() +
    normalizedStatus.slice(1)
  );
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function CustomerCommunicationHistory({
  communications,
}: CustomerCommunicationHistoryProps) {
  return (
    <Card>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">
            Communication History
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Previous customer communication records and
            their delivery status.
          </p>
        </div>

        <Badge variant="gray">
          {communications.length}{" "}
          {communications.length === 1
            ? "Message"
            : "Messages"}
        </Badge>
      </div>

      {communications.length === 0 ? (
        <div className="rounded-xl border border-dashed p-6 text-center">
          <p className="font-semibold text-gray-700">
            No communication history yet.
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Communications created for this customer
            will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {communications.map((communication) => (
            <article
              key={communication.id}
              className="rounded-xl border bg-gray-50 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-gray-800">
                    {formatChannel(
                      communication.channel
                    )}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    {formatDate(
                      communication.createdAt
                    )}
                  </p>
                </div>

                <Badge
                  variant={getStatusVariant(
                    communication.status
                  )}
                >
                  {formatStatus(
                    communication.status
                  )}
                </Badge>
              </div>

              {communication.subject && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Subject
                  </p>

                  <p className="mt-1 font-semibold text-gray-800">
                    {communication.subject}
                  </p>
                </div>
              )}

              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Message
                </p>

                <p className="mt-1 whitespace-pre-wrap leading-7 text-gray-700">
                  {communication.message}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </Card>
  );
}