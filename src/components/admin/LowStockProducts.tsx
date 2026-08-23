import Link from "next/link";

interface LowStockProduct {
  id: number;
  name: string;
  stock: number;
}

interface LowStockProductsProps {
  products: LowStockProduct[];
}

export default function LowStockProducts({
  products,
}: LowStockProductsProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-slate-900">Low Stock Products</h2>

        <Link href="/admin/products" className="text-sm font-semibold text-blue-600 hover:text-blue-700 hover:underline">
          Manage Products
        </Link>
      </div>

      {products.length === 0 ? (
        <p className="text-slate-500">Inventory is healthy.</p>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <div>
                <p className="font-semibold text-slate-900">{product.name}</p>
                <p className="mt-1 text-sm text-slate-500">Product ID #{product.id}</p>
              </div>

              <span className="inline-flex rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">
                {product.stock} left
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}