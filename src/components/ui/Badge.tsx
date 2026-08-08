import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;

  variant?:
   // ?= means optional property; if not provided, 
   // default value will be used
    | "primary"
    | "success"
    | "warning"
    | "danger"
    | "gray";
}

export default function Badge({
  children,
  variant = "gray",
}: BadgeProps) {
  const variants = {
    primary:
      "bg-blue-100 text-blue-700",

    success:
      "bg-green-100 text-green-700",

    warning:
      "bg-yellow-100 text-yellow-700",

    danger:
      "bg-red-100 text-red-700",

    gray:
      "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${variants[variant]}`}
    >
      {children}
    </span>
  );
}