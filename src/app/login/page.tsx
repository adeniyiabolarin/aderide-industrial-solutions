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
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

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
    <main className="mx-auto flex min-h-[85vh] max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md border-slate-200 shadow-[0_20px_45px_-32px_rgba(15,23,42,0.35)]">
        <div className="text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-3xl shadow-sm">
            👤
          </div>

          <SectionTitle
            title="Welcome back"
            subtitle="Sign in to continue shopping."
            className="mb-0 text-center"
          />
        </div>

        <div className="mt-8 space-y-5">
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
              placeholder="Enter your password"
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
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5 text-center">
          <p className="text-sm text-slate-600">
            Don&apos;t have an account?
            <Link href="/register" className="ml-2 font-semibold text-blue-700 transition hover:text-blue-800">
              Register
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}