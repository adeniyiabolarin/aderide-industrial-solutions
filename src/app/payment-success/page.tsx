"use client";

import { Suspense } from "react";
import PaymentSuccessContent from "./PaymentSuccessContex";

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-3xl mx-auto p-10">
          <h1 className="text-3xl font-bold">
            Verifying Payment...
          </h1>

          <p className="mt-4">
            Please wait while we verify your
            transaction.
          </p>
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
