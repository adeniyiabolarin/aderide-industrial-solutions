"use client";

import Image from "next/image";
import { useState } from "react";

import QuantitySelector from "./QuantitySelector";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

import { useCart } from "@/context/CartContext";

import { Product } from "@/types/product";

import { formatCurrency } from "@/lib/formatCurrency";

interface ProductDetailsClientProps {
  product: Product;
}

export default function ProductDetailsClient({
  product,
}: ProductDetailsClientProps) {
  const [quantity, setQuantity] =
    useState(1);

  const { addToCart } = useCart();

  const inStock = product.stock > 0;

  const imageSrc =
    product.image || "/placeholder-product.png";

  function handleAddToCart() {
    if (!inStock) return;

    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-12 p-10 lg:grid-cols-2">
            {/* Product Image */}

            <div className="flex items-center justify-center rounded-2xl bg-gray-100 p-8">
              <div className="relative h-[450px] w-full">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width:1024px) 100vw, 50vw"
                  className="object-contain transition-transform duration-300 hover:scale-105"
                />
              </div>
            </div>

            {/* Product Details */}

            <div className="flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="primary">
                  {product.category}
                </Badge>

                {inStock ? (
                  <Badge variant="success">
                    In Stock ({product.stock})
                  </Badge>
                ) : (
                  <Badge variant="danger">
                    Out of Stock
                  </Badge>
                )}
              </div>

              <h1 className="mt-5 text-4xl font-extrabold text-gray-900">
                {product.name}
              </h1>

              <p className="mt-6 text-4xl font-extrabold text-blue-700">
                {formatCurrency(product.price)}
              </p>

              <div className="mt-8">
                <h2 className="mb-3 text-lg font-bold text-gray-800">
                  Product Description
                </h2>

                <p className="leading-8 text-gray-600">
                  {product.description}
                </p>
              </div>

              {inStock && (
                <div className="mt-10">
                  <QuantitySelector
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                  />
                </div>
              )}

              <div className="mt-8">
                <Button
                  className="md:w-auto"
                  variant={
                    inStock
                      ? "primary"
                      : "danger"
                  }
                  disabled={!inStock}
                  onClick={handleAddToCart}
                >
                  {inStock
                    ? "Add To Cart"
                    : "Out of Stock"}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}