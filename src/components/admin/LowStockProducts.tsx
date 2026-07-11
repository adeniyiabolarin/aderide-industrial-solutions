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
    <div className="rounded-2xl bg-white p-8 shadow-lg">

      <div className="mb-6 flex items-center justify-between">

        <h2 className="text-2xl font-bold">
          Low Stock Products
        </h2>

        <Link
          href="/admin/products"
          className="text-sm font-semibold text-blue-600 hover:underline"
        >
          Manage Products
        </Link>

      </div>

      {products.length === 0 ? (

        <p className="text-gray-500">
          Inventory is healthy.
        </p>

      ) : (

        <div className="space-y-4">

          {products.map((product) => (

            <div
              key={product.id}
              className="flex items-center justify-between border-b pb-3 last:border-b-0"
            >

              <div>

                <p className="font-semibold">
                  {product.name}
                </p>

                <p className="text-sm text-gray-500">
                  Product ID #{product.id}
                </p>

              </div>

              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-700">
                {product.stock} left
              </span>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}