"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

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

      alert(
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
    <main className="flex min-h-[85vh] items-center justify-center bg-gray-50 px-6 py-12">

      <Card className="w-full max-w-md">

        <div className="text-center">

          <div className="mb-4 text-6xl">
            🛍️
          </div>

          <SectionTitle
            title="Create Account"
            subtitle={`Join ${SITE.name} and start shopping today.`}
          />

        </div>

        <div className="mt-8 space-y-5">

          <FormField label="Full Name">

            <Input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
            />

          </FormField>

          <FormField label="Email Address">

            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
            />

          </FormField>

          <FormField label="Password">

            <Input
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
            />

          </FormField>

          {error && (

            <div className="rounded-xl border border-red-300 bg-red-50 p-3">

              <p className="font-medium text-red-600">
                {error}
              </p>

            </div>

          )}

          <Button
            className="w-full"
            onClick={handleRegister}
            disabled={loading}
          >
            {loading
              ? "Creating Account..."
              : "Create Account"}
          </Button>

        </div>

        <div className="mt-8 text-center">

          <p className="text-gray-600">

            Already have an account?

            <Link
              href="/login"
              className="ml-2 font-semibold text-blue-600 hover:text-blue-700"
            >
              Login
            </Link>

          </p>

        </div>

      </Card>

    </main>
  );
}