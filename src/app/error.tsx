"use client";

interface ErrorPageProps {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  console.error(error);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-5xl flex-col items-center justify-center px-6 text-center">

      <div className="text-7xl">
        ⚠️
      </div>

      <h1 className="mt-8 text-4xl font-extrabold text-red-600">
        Something went wrong
      </h1>

      <p className="mt-4 max-w-xl text-gray-600">
        An unexpected error occurred while loading this page.
        Please try again.
      </p>

      <button
        onClick={reset}
        className="mt-8 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
      >
        Try Again
      </button>

    </main>
  );
}