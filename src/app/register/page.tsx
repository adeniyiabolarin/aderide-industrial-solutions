"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleRegister() {
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        "/api/register",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.message ||
            "Registration failed."
        );
        return;
      }

      toast.success(
        "Registration successful."
      );

      router.push("/login");
    } catch {
      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md border-slate-200 shadow-[0_20px_45px_-32px_rgba(15,23,42,0.35)]">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl shadow-sm">
            🛍️
          </div>

          <SectionTitle
            title="Create account"
            subtitle={`Join ${SITE.name} and start shopping today.`}
            className="mb-0 text-center"
          />
        </div>

        <div className="mt-8 space-y-5">
          <FormField label="Full name">
            <Input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1"
            />
          </FormField>

          <FormField label="Email address">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1"
            />
          </FormField>

          <FormField label="Password">
            <Input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1"
            />
          </FormField>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <Button
            className="w-full min-h-12"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5 text-center">
          <p className="text-sm text-slate-600">
            Already have an account?
            <Link href="/login" className="ml-2 font-semibold text-blue-700 transition hover:text-blue-800">
              Login
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}