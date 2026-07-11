import Link from "next/link";

import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center px-6 text-center">

      <div className="text-8xl">
        🔍
      </div>

      <h1 className="mt-8 text-5xl font-extrabold text-gray-800">
        404
      </h1>

      <h2 className="mt-3 text-3xl font-bold">
        Page Not Found
      </h2>

      <p className="mt-5 max-w-xl text-gray-600">
        Sorry, the page you&apos;re looking for doesn&apos;t exist,
        has been moved, or the URL may be incorrect.
      </p>

      <div className="mt-10">

        <Link href="/">
          <Button>
            Return to Home
          </Button>
        </Link>

      </div>

    </main>
  );
}