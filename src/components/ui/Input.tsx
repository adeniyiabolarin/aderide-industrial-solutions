import { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export default function Input({
  className = "",
  ...props
}: InputProps) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-gray-300 bg-white p-4
        text-gray-900 placeholder:text-gray-400 shadow-sm transition
        focus:border-blue-500 focus:ring-2 focus:ring-blue-500
        focus:outline-none ${className}
      `}
    />
  );
}