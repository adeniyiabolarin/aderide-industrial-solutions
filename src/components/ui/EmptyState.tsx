import { ReactNode } from "react";

interface Props {
  icon?: ReactNode;
  title: string;
  description: string;
}

export default function EmptyState({
  icon,
  title,
  description,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm sm:p-14">
      <div className="mb-5 text-5xl">{icon}</div>

      <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>

      <p className="mt-3 text-base text-slate-600">{description}</p>
    </div>
  );
}