export default function Loading() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-6">

      <div className="h-16 w-16 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

      <h2 className="mt-8 text-3xl font-bold text-gray-800">
        Loading...
      </h2>

      <p className="mt-3 text-center text-gray-500">
        Please wait while we prepare your shopping experience.
      </p>

    </main>
  );
}