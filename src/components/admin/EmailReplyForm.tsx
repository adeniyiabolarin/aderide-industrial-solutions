"use client";

import { useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

interface EmailReplyFormProps {
  recipientEmail: string;
  defaultSubject: string;
  endpoint: string;
  payload: Record<string, number | string>;
}

export default function EmailReplyForm({
  recipientEmail,
  defaultSubject,
  endpoint,
  payload,
}: EmailReplyFormProps) {
  const [subject, setSubject] = useState(defaultSubject);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedSubject) {
      setError("Subject is required.");
      return;
    }

    if (!trimmedMessage) {
      setError("Message is required.");
      return;
    }

    if (trimmedMessage.length > 5000) {
      setError("Message must not exceed 5000 characters.");
      return;
    }

    if (trimmedSubject.length > 150) {
      setError("Subject must not exceed 150 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...payload,
          subject: trimmedSubject,
          message: trimmedMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to send email reply."
        );
      }

      setSuccess("Email sent successfully.");
      setMessage("");
      setSubject(trimmedSubject);
    } catch (caughtError) {
      console.error("EMAIL REPLY ERROR:", caughtError);
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to send email reply."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="mb-4 text-2xl font-bold">Send Email Reply</h2>

      <p className="mb-6 text-sm text-gray-600">
        Recipient: <span className="font-semibold">{recipientEmail}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="reply-subject"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Subject
          </label>

          <input
            id="reply-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={150}
            disabled={loading}
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
          />
        </div>

        <div>
          <label
            htmlFor="reply-message"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Message
          </label>

          <textarea
            id="reply-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={7}
            maxLength={5000}
            disabled={loading}
            placeholder="Write your reply to the customer..."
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

        <Button type="submit" disabled={loading} className="w-full md:w-auto">
          {loading ? "Sending..." : "Send Email"}
        </Button>
      </form>
    </Card>
  );
}
