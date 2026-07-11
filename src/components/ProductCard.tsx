"use client";

import Image from "next/image";
import Link from "next/link";

import { Product } from "@/types/product";

import { useWishlist } from "@/context/WishlistContext";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";

import { formatCurrency } from "@/lib/formatCurrency";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const { addToWishlist } =
    useWishlist();

  const inStock = product.stock > 0;

  const imageSrc =
    product.image || "/placeholder-product.png";

  return (
    <Card className="flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1">
      <Link
        href={`/products/${product.id}`}
        aria-label={`View ${product.name}`}
        className="flex-1"
      >
        <div className="relative h-64 w-full bg-gray-100">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
            className="object-contain p-4 transition-transform duration-300 hover:scale-105"
          />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="line-clamp-2 text-xl font-bold text-gray-900">
              {product.name}
            </h2>

            <Badge>{product.category}</Badge>
          </div>

          <p className="text-2xl font-extrabold text-blue-700">
            {formatCurrency(product.price)}
          </p>

          <p className="line-clamp-3 text-sm leading-6 text-gray-600">
            {product.description}
          </p>

          <div>
            {inStock ? (
              <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                In Stock ({product.stock})
              </span>
            ) : (
              <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700">
                Out of Stock
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="p-5 pt-0">
        <Button
          variant="outline"
          className="w-full"
          disabled={!inStock}
          onClick={() =>
            addToWishlist({
              id: product.id,
              name: product.name,
            })
          }
        >
          {inStock
            ? "♡ Add To Wishlist"
            : "Out of Stock"}
        </Button>
      </div>
    </Card>
  );
}