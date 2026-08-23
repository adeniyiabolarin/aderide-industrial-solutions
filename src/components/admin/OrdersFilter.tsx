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
        className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end"
      >
        <input type="hidden" name="search" value={search} />

        <div className="flex flex-col gap-1.5 sm:min-w-[180px]">
          <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Status</label>
          <select name="status" defaultValue={status} className="min-h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5 sm:min-w-[180px]">
          <label className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Sort</label>
          <select name="sort" defaultValue={sort} className="min-h-11 rounded-xl border border-slate-300 bg-slate-50 px-3 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20">
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>
        </div>

        <button type="submit" className="min-h-11 rounded-xl bg-blue-600 px-5 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
          Apply Filters
        </button>
      </form>
    </>
  );
}