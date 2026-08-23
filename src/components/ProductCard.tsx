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

export default function ProductCard({ product }: ProductCardProps) {
  const { addToWishlist } = useWishlist();
  const inStock = product.stock > 0;
  const imageSrc = product.image || "/placeholder-product.png";

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-slate-200 bg-white transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-md">
      <Link href={`/products/${product.id}`} aria-label={`View ${product.name}`} className="block flex-1">
        <div className="relative h-64 w-full overflow-hidden bg-slate-100">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-contain p-4 transition duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="line-clamp-2 text-lg font-bold text-slate-900">{product.name}</h2>
            <Badge variant="primary">{product.category}</Badge>
          </div>

          <p className="text-2xl font-extrabold tracking-tight text-blue-700">{formatCurrency(product.price)}</p>

          <p className="line-clamp-3 text-sm leading-6 text-slate-600">{product.description}</p>

          <div>
            {inStock ? (
              <Badge variant="success">In Stock ({product.stock})</Badge>
            ) : (
              <Badge variant="danger">Out of Stock</Badge>
            )}
          </div>
        </div>
      </Link>

      <div className="px-5 pb-5 pt-0">
        <Button
          type="button"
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
          {inStock ? "♡ Add to Wishlist" : "Out of Stock"}
        </Button>
      </div>
    </Card>
  );
}