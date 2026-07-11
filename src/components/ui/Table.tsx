import { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export default function Table({
  children,
}: Props) {
  return (
    <div className="overflow-x-auto bg-white rounded-2xl border shadow-lg">
      <table className="min-w-full">
        {children}
      </table>
    </div>
  );
}