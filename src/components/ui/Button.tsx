import { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
 variant?: "primary" | "secondary" | "danger" | "success" | "outline";
}

export default function Button({
 variant = "primary",
 className = "",
 children,
 ...props
}: ButtonProps) {
 const variants = {
   primary:
     "bg-blue-600 text-white shadow-sm hover:bg-blue-700 active:translate-y-0.5",
   secondary:
     "bg-slate-900 text-white shadow-sm hover:bg-slate-800 active:translate-y-0.5",
   success:
     "bg-emerald-600 text-white shadow-sm hover:bg-emerald-700 active:translate-y-0.5",
   danger:
     "bg-red-600 text-white shadow-sm hover:bg-red-700 active:translate-y-0.5",
   outline:
     "border border-blue-600 bg-white text-blue-700 hover:bg-blue-50 active:translate-y-0.5",
 };

 return (
   <button
     {...props}
     className={`
       inline-flex
       items-center
       justify-center
       rounded-xl
       px-5
       py-2.5
       text-sm
       font-semibold
       transition-all
       duration-200
       focus-visible:outline-none
       focus-visible:ring-2
       focus-visible:ring-blue-500
       focus-visible:ring-offset-2
       disabled:cursor-not-allowed
       disabled:opacity-50
       ${variants[variant]}
       ${className}
     `}
   >
     {children}
   </button>
 );
}