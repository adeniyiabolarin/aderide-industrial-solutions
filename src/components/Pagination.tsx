import Link from "next/link";

import Button from "@/components/ui/Button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  search?: string;
}

export default function Pagination({
  currentPage,
  totalPages,
  search = "",
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="mt-10 flex items-center justify-center gap-4">

      <Link
        href={`/admin/products?page=${Math.max(
          currentPage - 1,
          1
        )}&search=${search}`}
      >
        <Button
          variant="secondary"
          className="w-auto"
          disabled={currentPage === 1}
        >
          Previous
        </Button>
      </Link>

      <span className="rounded-lg bg-gray-100 px-5 py-3 font-semibold">
        Page {currentPage} of {totalPages}
      </span>

      <Link
        href={`/admin/products?page=${Math.min(
          currentPage + 1,
          totalPages
        )}&search=${search}`}
      >
        <Button
          variant="secondary"
          className="w-auto"
          disabled={currentPage === totalPages}
        >
          Next
        </Button>
      </Link>

    </div>
  );
}