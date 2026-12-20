"use client";

import { useState } from "react";
import Link from "next/link";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";
import { toast } from "sonner";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedWhatsapp = whatsapp.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    // Required fields
    if (
      !trimmedName ||
      !trimmedEmail ||
      !trimmedSubject ||
      !trimmedMessage
    ) {
      toast.error("Please complete all fields.");
      return;
    }

    // Full name validation
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      toast.error("Please enter a valid full name.");
      return;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(trimmedEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    // Subject validation
    if (trimmedSubject.length < 2 || trimmedSubject.length > 150) {
      toast.error("Please enter a valid subject.");
      return;
    }

    if (trimmedWhatsapp && (trimmedWhatsapp.length < 7 || trimmedWhatsapp.length > 30)) {
      toast.error("Please enter a valid WhatsApp number.");
      return;
    }

    // Message validation
    if (trimmedMessage.length < 10 || trimmedMessage.length > 5000) {
      toast.error(
        "Your message must be between 10 and 5000 characters."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          whatsapp: trimmedWhatsapp || undefined,
          subject: trimmedSubject,
          message: trimmedMessage,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Failed to send message.");
        return;
      }

      toast.success(
        "Thank you for your message. We'll get back to you soon."
      );

      setName("");
      setEmail("");
      setWhatsapp("");
      setSubject("");
      setMessage("");
    } catch {
      toast.error(
        "Unable to send your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title={`Contact ${SITE.name}`}
        subtitle={SITE.tagline}
        className="text-slate-900"
      />

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.7fr] lg:items-start">
        <div className="space-y-5">
          {[
            ["📍", "Address", `${SITE.name} Headquarters\nLagos, Nigeria`],
            ["📞", "Phone", SITE.whatsappSupportNumber],
            ["📧", "Email", SITE.email],
            ["🕒", "Business Hours", "Monday - Friday\n9:00 AM - 6:00 PM"],
          ].map(([icon, title, details]) => (
            <Card key={title} className="border-slate-200">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">{icon}</div>
              <h2 className="text-xl font-bold text-slate-900">{title}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">{details}</p>
            </Card>
          ))}
        </div>

        <Card className="border-slate-200 shadow-[0_20px_45px_-32px_rgba(15,23,42,0.35)]">
          <h2 className="mb-2 text-3xl font-bold tracking-tight text-slate-900">Send us a message</h2>
          <p className="mb-8 text-base leading-7 text-slate-600">
            Have a question, feedback, or need assistance? Our support team is here to help.
          </p>

          <div className="space-y-5">
            <FormField label="Full name">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                maxLength={100}
                className="mt-1"
              />
            </FormField>

            <FormField label="Email address">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@email.com"
                maxLength={254}
                className="mt-1"
              />
            </FormField>

            <FormField label="WhatsApp number (optional)">
              <Input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+2348000000000"
                maxLength={30}
                className="mt-1"
              />
            </FormField>

            <FormField label="Subject">
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Order inquiry"
                maxLength={150}
                className="mt-1"
              />
            </FormField>

            <FormField label="Message">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                maxLength={5000}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-4 text-base text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="How can we help you?"
              />
            </FormField>

            <Button onClick={handleSubmit} disabled={isSubmitting} className="min-h-12 w-full sm:w-auto">
              {isSubmitting ? "Sending..." : "Send message"}
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-10 text-center">
        <Link href="/">
          <Button variant="secondary" className="min-h-12 w-full max-w-xs">
            Back to home
          </Button>
        </Link>
      </div>
    </main>
  );
}