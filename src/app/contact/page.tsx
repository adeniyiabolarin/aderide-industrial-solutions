"use client";

import { useState } from "react";
import Link from "next/link";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";

export default function ContactPage() {
  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [subject, setSubject] =
    useState("");

  const [message, setMessage] =
    useState("");

  function handleSubmit() {
    if (
      !name ||
      !email ||
      !subject ||
      !message
    ) {
      alert("Please complete all fields.");
      return;
    }

    alert(
      "Thank you for contacting us. We'll get back to you soon."
    );

    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <SectionTitle
        title="Contact StoreSphere"
        subtitle={SITE.tagline}
      />

      <div className="grid gap-10 lg:grid-cols-3">

        {/* Contact Information */}

        <div className="space-y-6">

          <Card>

            <div className="mb-4 text-5xl">
              📍
            </div>

            <h2 className="text-2xl font-bold">
              Address
            </h2>

            <p className="mt-3 leading-7 text-gray-600">
              {SITE.name} Headquarters
              <br />
              Lagos, Nigeria
            </p>

          </Card>

          <Card>

            <div className="mb-4 text-5xl">
              📞
            </div>

            <h2 className="text-2xl font-bold">
              Phone
            </h2>

            <p className="mt-3 text-gray-600">
              +234 XXX XXX XXXX
            </p>

          </Card>

          <Card>

            <div className="mb-4 text-5xl">
              📧
            </div>

            <h2 className="text-2xl font-bold">
              Email
            </h2>

            <p className="mt-3 text-gray-600">
              {SITE.email}
            </p>

          </Card>

          <Card>

            <div className="mb-4 text-5xl">
              🕒
            </div>

            <h2 className="text-2xl font-bold">
              Business Hours
            </h2>

            <p className="mt-3 text-gray-600">
              Monday - Friday
              <br />
              9:00 AM - 6:00 PM
            </p>

          </Card>

        </div>

        {/* Contact Form */}

        <Card className="lg:col-span-2">

          <h2 className="mb-2 text-3xl font-bold">
            Send Us a Message
          </h2>

          <p className="mb-8 text-gray-600">
            Have a question, feedback or need assistance?
            Our team is here to help.
          </p>

          <div className="space-y-6">

            <FormField label="Full Name">

              <Input
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="John Doe"
              />

            </FormField>

            <FormField label="Email Address">

              <Input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="john@email.com"
              />

            </FormField>

            <FormField label="Subject">

              <Input
                value={subject}
                onChange={(e) =>
                  setSubject(e.target.value)
                }
                placeholder="Order Inquiry"
              />

            </FormField>

            <FormField label="Message">

              <textarea
                value={message}
                onChange={(e) =>
                  setMessage(e.target.value)
                }
                rows={6}
                className="w-full rounded-xl border border-gray-300 bg-white p-4 text-gray-900 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="How can we help you?"
              />

            </FormField>

            <Button onClick={handleSubmit}>
              Send Message
            </Button>

          </div>

        </Card>

      </div>

      <div className="mt-12 text-center">

        <Link href="/">

          <Button
            variant="secondary"
            className="max-w-sm"
          >
            Back to Home
          </Button>

        </Link>

      </div>

    </main>
  );
}