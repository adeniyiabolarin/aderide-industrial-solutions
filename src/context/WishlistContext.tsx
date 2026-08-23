"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "@/context/AuthContext";
import { WishlistItem } from "@/types/wishlist";

interface WishlistContextType {
  wishlistItems: WishlistItem[];

  addToWishlist: (
    product: WishlistItem
  ) => void;

  removeFromWishlist: (
    id: number
  ) => void;

  clearWishlist: () => void;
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
  const { user, loading } = useAuth();

  const [wishlistItems, setWishlistItems] =
    useState<WishlistItem[]>([]);

  const [storageKey, setStorageKey] =
    useState<string | null>(null);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user?.email) {
      setStorageKey(null);
      setWishlistItems([]);
      return;
    }

    const normalizedEmail =
      user.email.trim().toLowerCase();

    const key =
      `sofycart:wishlist:${normalizedEmail}`;

    setStorageKey(key);

    try {
      const saved =
        localStorage.getItem(key);

      if (saved) {
        const parsed = JSON.parse(saved);

        setWishlistItems(
          Array.isArray(parsed)
            ? parsed
            : []
        );
      } else {
        setWishlistItems([]);
      }
    } catch {
      setWishlistItems([]);
    }
  }, [user?.email, loading]);

  useEffect(() => {
    if (!storageKey) {
      return;
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(wishlistItems)
      );
    } catch (error) {
      console.error(
        "Failed to save wishlist:",
        error
      );
    }
  }, [wishlistItems, storageKey]);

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

  function clearWishlist() {
    setWishlistItems([]);

    if (!storageKey) {
      return;
    }

    try {
      localStorage.removeItem(
        storageKey
      );
    } catch (error) {
      console.error(
        "Failed to clear wishlist:",
        error
      );
    }
  }

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}