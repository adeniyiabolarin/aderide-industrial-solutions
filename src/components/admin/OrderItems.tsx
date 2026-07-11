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
    <Card className="mb-8">

      <h2 className="mb-6 text-2xl font-bold">
        Purchased Products
      </h2>

      <div className="space-y-5">

        {items.map((item) => (

          <Card
            key={item.id}
            className="flex flex-col justify-between md:flex-row"
          >

            <div>

              <h3 className="text-xl font-bold">
                {item.product.name}
              </h3>

              <p className="mt-3">
                Product ID:
                <strong className="ml-2">
                  #{item.product.id}
                </strong>
              </p>

              <p>
                Quantity:
                <strong className="ml-2">
                  {item.quantity}
                </strong>
              </p>

              <p>
                Unit Price:
                <strong className="ml-2">
                  {formatCurrency(item.price)}
                </strong>
              </p>

              <p>
                Remaining Stock:
                <strong className="ml-2">
                  {item.product.stock}
                </strong>
              </p>

            </div>

            <div className="mt-5 text-left md:mt-0 md:text-right">

              <p className="text-sm text-gray-500">
                Subtotal
              </p>

              <p className="text-xl font-bold text-green-700">
                {formatCurrency(
                  item.price * item.quantity
                )}
              </p>

            </div>

          </Card>

        ))}

      </div>

    </Card>
  );
}