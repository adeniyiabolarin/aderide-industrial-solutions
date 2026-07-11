"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import { WishlistItem } from "@/types/wishlist";

interface WishlistContextType {
  wishlistItems: WishlistItem[];

  addToWishlist: (
    product: WishlistItem
  ) => void;

  removeFromWishlist: (
    id: number
  ) => void;
}

const WishlistContext =
  createContext<WishlistContextType | undefined>(
    undefined
  );

export function useWishlist() {
  const context =
    useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}

export function WishlistProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [wishlistItems, setWishlistItems] =
    useState<WishlistItem[]>([]);

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem("wishlistItems");

      if (saved) {
        setWishlistItems(
          JSON.parse(saved)
        );
      }
    } catch {
      setWishlistItems([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "wishlistItems",
        JSON.stringify(wishlistItems)
      );
    } catch (error) {
      console.error(
        "Failed to save wishlist:",
        error
      );
    }
  }, [wishlistItems]);

  function addToWishlist(
    product: WishlistItem
  ) {
    setWishlistItems((previous) => {
      const existing =
        previous.find(
          (item) =>
            item.id === product.id
        );

      if (existing) {
        return previous;
      }

      return [...previous, product];
    });
  }

  function removeFromWishlist(
    id: number
  ) {
    setWishlistItems((previous) =>
      previous.filter(
        (item) => item.id !== id
      )
    );
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}