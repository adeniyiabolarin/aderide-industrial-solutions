import { ReactNode } from "react";

interface Props {
  open: boolean;

  children: ReactNode;
}

export default function Modal({
  open,
  children,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg">
        {children}
      </div>
    </div>
  );
}