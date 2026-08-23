import { ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  variant?: "primary" | "success" | "warning" | "danger" | "gray";
}

export default function Badge({
  children,
  variant = "gray",
}: BadgeProps) {
  const variants = {
   primary: "bg-blue-100 text-blue-700",
   success: "bg-emerald-100 text-emerald-700",
   warning: "bg-amber-100 text-amber-700",
   danger: "bg-red-100 text-red-700",
   gray: "bg-slate-100 text-slate-700",
  };

  return (
   <span
     className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide ${variants[variant]}`}
   >
     {children}
   </span>
  );
}