export interface EmailPayload {
  to: string;
  subject: string;
  message: string;
}

export async function sendCustomerEmail({
  to,
  subject,
  message,
}: EmailPayload) {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;
  const fromName =
    process.env.EMAIL_FROM_NAME ?? "Aderide Industrial Solutions";

  if (!apiKey || !from) {
    throw new Error(
      "Brevo email provider is not configured. Set BREVO_API_KEY and EMAIL_FROM."
    );
  }

  const url = "https://api.brevo.com/v3/smtp/email";

  const payload = {
    sender: {
      name: fromName,
      email: from,
    },
    to: [
      {
        email: to,
      },
    ],
    subject,
    textContent: message,
    replyTo: {
      email: from,
      name: fromName,
    },
  } as const;

  let resp: Response | undefined;

  try {
    resp = await fetch(url, {
      method: "POST",
      headers: {
        "api-key": apiKey,
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch (err) {
    console.error("BREVO_REQUEST_FAILED", { message: (err as any)?.message ?? String(err) });
    throw new Error("Unable to send email. Please verify the email provider configuration and try again.");
  }

  if (!resp.ok) {
    let body: any = null;
    try {
      body = await resp.json();
    } catch (e) {
      try {
        body = await resp.text();
      } catch (e2) {
        body = null;
      }
    }

    console.error("BREVO_EMAIL_ERROR", {
      status: resp.status,
      body: typeof body === "string" ? body : body?.message ?? body,
    });

    throw new Error("Unable to send email. Please verify the email provider configuration and try again.");
  }

  // Success — Brevo returned 2xx. Nothing to return; callers rely on database workflow for status updates.
}
