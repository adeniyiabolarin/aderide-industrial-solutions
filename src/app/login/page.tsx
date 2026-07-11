"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/FormField";
import Input from "@/components/ui/Input";
import SectionTitle from "@/components/ui/SectionTitle";

export default function LoginPage() {
  const router = useRouter();

  const { login, loading, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");
  const [error, setError] =
    useState("");

  useEffect(() => {
    if (user) {
      router.push("/");
    }
  }, [router, user]);

  async function handleLogin() {
    setError("");

    const success = await login(
      email,
      password
    );

    if (success) {
      router.push("/");
      return;
    }

    setError(
      "Invalid email or password."
    );
  }

  return (
    <main className="flex min-h-[85vh] items-center justify-center bg-gray-50 px-6 py-12">

      <Card className="w-full max-w-md">

        <div className="text-center">

          <div className="mb-4 text-6xl">
            👤
          </div>

          <SectionTitle
            title="Welcome Back"
            subtitle="Sign in to continue shopping."
          />

        </div>

        <div className="mt-8 space-y-5">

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
              placeholder="Enter your password"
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
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>

        </div>

        <div className="mt-8 text-center">

            <p className="text-gray-600">

            Don&apos;t have an account?

            <Link
              href="/register"
              className="ml-2 font-semibold text-blue-600 hover:text-blue-700"
            >
              Register
            </Link>

          </p>

        </div>

      </Card>

    </main>
  );
}