import AdminSearchBar from "@/components/AdminSearchBar";

interface OrdersFilterProps {
  search: string;
  status: string;
  sort: string;
}

export default function OrdersFilter({
  search,
  status,
  sort,
}: OrdersFilterProps) {
  return (
    <>
      <AdminSearchBar
        action="/admin/orders"
        defaultValue={search}
        placeholder="Search customer, email or payment reference..."
      />

      <form
        action="/admin/orders"
        className="mb-8 flex flex-wrap items-center gap-4 rounded-xl border bg-white p-4 shadow-sm"
      >
        <input
          type="hidden"
          name="search"
          value={search}
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">
            Status
          </label>

          <select
            name="status"
            defaultValue={status}
            className="rounded-lg border px-4 py-2"
          >
            <option value="">
              All Statuses
            </option>

            <option value="Pending">
              Pending
            </option>

            <option value="Paid">
              Paid
            </option>

            <option value="Processing">
              Processing
            </option>

            <option value="Shipped">
              Shipped
            </option>

            <option value="Delivered">
              Delivered
            </option>

            <option value="Cancelled">
              Cancelled
            </option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-600">
            Sort
          </label>

          <select
            name="sort"
            defaultValue={sort}
            className="rounded-lg border px-4 py-2"
          >
            <option value="desc">
              Newest First
            </option>

            <option value="asc">
              Oldest First
            </option>
          </select>
        </div>

        <button
          type="submit"
          className="mt-6 rounded-lg bg-blue-600 px-5 py-2 font-medium text-white transition hover:bg-blue-700"
        >
          Apply Filters
        </button>
      </form>
    </>
  );
}