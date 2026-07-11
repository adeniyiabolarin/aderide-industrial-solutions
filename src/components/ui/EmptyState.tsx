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
    <div className="bg-white rounded-2xl border shadow-lg p-16 text-center">
      <div className="text-6xl mb-6">
        {icon}
      </div>

      <h2 className="text-3xl font-bold text-gray-800">
        {title}
      </h2>

      <p className="text-gray-500 mt-4">
        {description}
      </p>
    </div>
  );
}