import {
  ButtonHTMLAttributes,
} from "react";

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "secondary"
    | "danger"
    | "success"
    | "outline";
}

export default function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 active:scale-95",

    secondary:
      "bg-slate-800 text-white hover:bg-slate-900 active:scale-95",

    success:
      "bg-green-600 text-white hover:bg-green-700 active:scale-95",

    danger:
      "bg-red-600 text-white hover:bg-red-700 active:scale-95",

    outline:
      "border-2 border-blue-600 bg-white text-blue-600 hover:bg-blue-600 hover:text-white",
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
        py-3
        text-base
        font-semibold
        shadow-md
        transition-all
        duration-200
        hover:shadow-lg
        focus:outline-none
        focus:ring-2
        focus:ring-blue-500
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