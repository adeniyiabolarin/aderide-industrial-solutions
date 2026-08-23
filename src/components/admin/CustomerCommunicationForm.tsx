"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import Button from "@/components/ui/Button";

type CommunicationChannel = "EMAIL" | "WHATSAPP";

interface CustomerCommunicationFormProps {
  customerId: number;
}

export default function CustomerCommunicationForm({
  customerId,
}: CustomerCommunicationFormProps) {
  const router = useRouter();

  const [channel, setChannel] =
    useState<CommunicationChannel>("EMAIL");

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isEmail = channel === "EMAIL";

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (isEmail && !trimmedSubject) {
      setError(
        "A subject is required for email communication."
      );

      return;
    }

    if (!trimmedMessage) {
      setError("Message is required.");

      return;
    }

    if (trimmedMessage.length > 5000) {
      setError(
        "Message must not exceed 5000 characters."
      );

      return;
    }

    if (trimmedSubject.length > 150) {
      setError(
        "Subject must not exceed 150 characters."
      );

      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/admin/customers/communication",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customerId,
            channel,
            subject: trimmedSubject,
            message: trimmedMessage,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ??
            "Unable to create communication."
        );
      }

      setSubject("");
      setMessage("");

      setSuccess(
        "Communication has been queued successfully."
      );

      router.refresh();
    } catch (error) {
      console.error(
        "CUSTOMER COMMUNICATION ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the communication."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      <div>
        <label
          htmlFor="communication-channel"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Communication Channel
        </label>

        <select
          id="communication-channel"
          value={channel}
          onChange={(event) =>
            setChannel(
              event.target.value as CommunicationChannel
            )
          }
          disabled={loading}
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        >
          <option value="EMAIL">
            Email
          </option>

          <option value="WHATSAPP">
            WhatsApp
          </option>
        </select>
      </div>

      <div>
        <label
          htmlFor="communication-subject"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Subject
          {!isEmail && (
            <span className="ml-2 font-normal text-gray-400">
              Optional
            </span>
          )}
        </label>

        <input
          id="communication-subject"
          type="text"
          value={subject}
          onChange={(event) =>
            setSubject(event.target.value)
          }
          maxLength={150}
          disabled={loading}
          placeholder={
            isEmail
              ? "Enter email subject"
              : "Enter a subject if needed"
          }
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {subject.length}/150
        </p>
      </div>

      <div>
        <label
          htmlFor="communication-message"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Message
        </label>

        <textarea
          id="communication-message"
          value={message}
          onChange={(event) =>
            setMessage(event.target.value)
          }
          maxLength={5000}
          rows={7}
          disabled={loading}
          placeholder="Write your customer follow-up message..."
          className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {message.length}/5000
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
        >
          {success}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        disabled={loading}
      >
        {loading
          ? "Queuing..."
          : `Send via ${
              isEmail ? "Email" : "WhatsApp"
            }`}
      </Button>

      <p className="text-xs leading-5 text-gray-500">
        The message is recorded first. Actual Email
        and WhatsApp delivery will be connected to
        their respective providers in the communication
        service layer.
      </p>
    </form>
  );
}