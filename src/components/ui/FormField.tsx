import { ReactNode } from "react";

interface Props {
  label: string;

  children: ReactNode;

  error?: string;
}

export default function FormField({
  label,
  children,
  error,
}: Props) {
  return (
    <div className="space-y-2">
      <label className="font-semibold text-gray-700">
        {label}
      </label>

      {children}

      {error && (
        <p className="text-red-600 text-sm">
          {error}
        </p>
      )}
    </div>
  );
}