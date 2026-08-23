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
      <label className="block text-sm font-semibold text-slate-700">{label}</label>

      {children}

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}