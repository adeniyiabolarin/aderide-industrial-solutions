"use client";

import Link from "next/link";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";

import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const {
    wishlistItems,
    removeFromWishlist,
  } = useWishlist();

  if (wishlistItems.length === 0) {
    return (
      <main className="mx-auto max-w-5xl px-6 py-10">
        <SectionTitle
          title="My Wishlist"
          subtitle="Save products you'd like to purchase later."
        />

        <EmptyState
          icon="❤️"
          title="Your Wishlist"
          description="Your wishlist is currently empty."
        />

        <div className="mt-8 flex justify-center">
          <Link href="/">
            <Button className="w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <SectionTitle
        title="My Wishlist"
        subtitle="Products you've saved for later."
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {wishlistItems.map((item) => (
          <Card key={item.id}>
            <div className="mb-4 text-center text-5xl">
              ❤️
            </div>

            <h2 className="text-center text-2xl font-bold text-gray-800">
              {item.name}
            </h2>

            <div className="mt-8 flex flex-col gap-3">
              <Link href={`/products/${item.id}`}>
                <Button className="w-full">
                  View Product
                </Button>
              </Link>

              <Button
                variant="danger"
                className="w-full"
                onClick={() =>
                  removeFromWishlist(item.id)
                }
              >
                Remove
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}