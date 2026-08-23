import Card from "@/components/ui/Card";

import { formatCurrency } from "@/lib/formatCurrency";

interface OrderItem {
  id: number;
  quantity: number;
  price: number;

  product: {
    id: number;
    name: string;
    stock: number;
  };
}

interface OrderItemsProps {
  items: OrderItem[];
}

export default function OrderItems({
  items,
}: OrderItemsProps) {
  return (
    <Card className="border-slate-200 bg-white shadow-sm">
      <h2 className="mb-6 text-2xl font-bold text-slate-900">Purchased Products</h2>

      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-xl font-bold text-slate-900">{item.product.name}</h3>

              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <p>Product ID: <span className="font-semibold text-slate-800">#{item.product.id}</span></p>
                <p>Quantity: <span className="font-semibold text-slate-800">{item.quantity}</span></p>
                <p>Unit Price: <span className="font-semibold text-slate-800">{formatCurrency(item.price)}</span></p>
                <p>Remaining Stock: <span className="font-semibold text-slate-800">{item.product.stock}</span></p>
              </div>
            </div>

            <div className="text-left md:text-right">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Subtotal</p>
              <p className="mt-2 text-xl font-black text-emerald-700">{formatCurrency(item.price * item.quantity)}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}