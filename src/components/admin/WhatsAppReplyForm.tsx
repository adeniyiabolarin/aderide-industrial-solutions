"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";

type WhatsAppReplyFormProps = {
  contactId: number;
  recipientNumber: string;
  defaultMessage?: string;
};

export default function WhatsAppReplyForm({
  contactId,
  recipientNumber,
  defaultMessage = "",
}: WhatsAppReplyFormProps) {
  const router = useRouter();
  const [number, setNumber] = useState(recipientNumber ?? "");
  const [message, setMessage] = useState(defaultMessage ?? "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [replyId, setReplyId] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("");

  function normalizeNumber(input: string): { normalized?: string; error?: string } {
    let s = (input ?? "").trim();

    if (!s) {
      return { error: "Phone number is required." };
    }

    if (/[A-Za-z]/.test(s)) {
      return { error: "Phone number must not contain letters." };
    }

    s = s.replace(/[+\s\-().]/g, "");

    if (s.startsWith("00")) {
      s = s.slice(2);
    }

    if (!/^\d+$/.test(s)) {
      return { error: "Phone number contains invalid characters." };
    }

    if (s.startsWith("0") && s.length === 11) {
      s = `234${s.slice(1)}`;
    }

    s = s.replace(/^\+/, "");

    if (s.length < 7 || s.length > 15) {
      return { error: "Phone number length is invalid after normalization." };
    }

    return { normalized: s };
  }

  function validateMessage(text: string): string | null {
    const t = text.trim();
    if (!t) return "Message is required.";
    if (t.length > 2000) return "Message must not exceed 2000 characters.";
    return null;
  }

  async function handleOpenWhatsApp() {
    setError("");

    const msgError = validateMessage(message);
    if (msgError) {
      setError(msgError);
      return;
    }

    const { normalized, error: normError } = normalizeNumber(number);
    if (normError || !normalized) {
      setError(normError ?? "Unable to normalize number.");
      return;
    }

    const whatsappWindow = window.open("about:blank", "_blank");
    if (!whatsappWindow) {
      setError("Please allow pop-ups to open WhatsApp.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/admin/contacts/whatsapp/prepare", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contactId,
          recipientNumber: normalized,
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        whatsappWindow.close();
        throw new Error(data.message || "Unable to prepare WhatsApp reply.");
      }

      setReplyId(data.replyId);
      setStatus("WhatsApp opened");

      const url = `https://wa.me/${data.normalizedNumber}?text=${encodeURIComponent(message.trim())}`;
      whatsappWindow.location.href = url;
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to open WhatsApp. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleMarkAsSent() {
    if (!replyId) {
      setError("No WhatsApp reply record is available to confirm.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/contacts/whatsapp/confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ replyId }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to confirm WhatsApp delivery.");
      }

      setStatus("Manually confirmed as sent");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to confirm WhatsApp delivery."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <h2 className="mb-4 text-2xl font-bold">Reply on WhatsApp</h2>

      <p className="mb-4 text-sm text-gray-600">
        WhatsApp will open with the recipient and message prepared. You must press Send manually in WhatsApp.
      </p>

      <p className="mb-4 text-sm text-gray-500">
        Nigerian local numbers beginning with 0 are converted to +234. For international numbers, enter the full country code.
      </p>

      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">WhatsApp Number</label>
          <Input
            value={number}
            onChange={(e) => setNumber((e.target as HTMLInputElement).value)}
            placeholder="+2348000000000"
            maxLength={30}
            disabled={loading}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">Message</label>
          <textarea
            value={message}
            onChange={(e) => setMessage((e.target as HTMLTextAreaElement).value)}
            rows={6}
            maxLength={2000}
            disabled={loading}
            placeholder="Write your WhatsApp message to the customer..."
            className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100"
          />
          <p className="mt-1 text-right text-xs text-gray-400">{message.length}/2000</p>
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        {status && (
          <p role="status" className="rounded-lg bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
            {status}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={handleOpenWhatsApp} disabled={loading || !!replyId}>
            {loading ? "Opening..." : "Open WhatsApp"}
          </Button>

          {replyId && status !== "Manually confirmed as sent" && (
            <Button variant="secondary" onClick={handleMarkAsSent} disabled={loading}>
              Mark as Sent
            </Button>
          )}
        </div>

        {replyId && (
          <p className="text-xs text-gray-500">
            Only click Mark as Sent after you have actually pressed Send in WhatsApp.
          </p>
        )}
      </div>
    </Card>
  );
}
