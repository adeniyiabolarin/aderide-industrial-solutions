interface LoadingProps {
  message?: string;
}

export default function Loading({
  message = "Loading...",
}: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />

      <p className="mt-4 text-gray-600 font-medium">
        {message}
      </p>
    </div>
  );
}