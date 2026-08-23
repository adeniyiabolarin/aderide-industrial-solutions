import { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export default function Input({
  className = "",
  ...props
}: InputProps) {
  return (
    <input
      {...props}
      className={`
        h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5
        text-base text-slate-900 shadow-sm transition
        placeholder:text-slate-400
        focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100
        disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500
        ${className}
      `}
    />
  );
}