"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "@/context/AuthContext";
import { CartItem } from "@/types/cart";

interface CartContextType {
  cartItems: CartItem[];

  addToCart: (product: CartItem) => void;

  removeFromCart: (id: number) => void;

  updateQuantity: (
    id: number,
    quantity: number
  ) => void;

  increaseQuantity: (id: number) => void;

  decreaseQuantity: (id: number) => void;

  clearCart: () => void;
}

const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useCart must be used inside CartProvider"
    );
  }

  return context;
}

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading } = useAuth();

  const [cartItems, setCartItems] =
    useState<CartItem[]>([]);

  const [storageKey, setStorageKey] =
    useState<string | null>(null);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user?.email) {
      setStorageKey(null);
      setCartItems([]);
      return;
    }

    const normalizedEmail =
      user.email.trim().toLowerCase();

    const key =
      `sofycart:cart:${normalizedEmail}`;

    setStorageKey(key);

    try {
      const saved =
        localStorage.getItem(key);

      if (saved) {
        const parsed = JSON.parse(saved);

        setCartItems(
          Array.isArray(parsed)
            ? parsed
            : []
        );
      } else {
        setCartItems([]);
      }
    } catch {
      setCartItems([]);
    }
  }, [user?.email, loading]);

  useEffect(() => {
    if (!storageKey) {
      return;
    }

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(cartItems)
      );
    } catch (error) {
      console.error(
        "Failed to save cart:",
        error
      );
    }
  }, [cartItems, storageKey]);

  function addToCart(
    product: CartItem
  ) {
    setCartItems((previous) => {
      const existing =
        previous.find(
          (item) =>
            item.id === product.id
        );

      if (existing) {
        return previous.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity:
                  item.quantity +
                  product.quantity,
              }
            : item
        );
      }

      return [...previous, product];
    });
  }

  function removeFromCart(
    id: number
  ) {
    setCartItems((previous) =>
      previous.filter(
        (item) => item.id !== id
      )
    );
  }

  function updateQuantity(
    id: number,
    quantity: number
  ) {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }

    setCartItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity,
            }
          : item
      )
    );
  }

  function increaseQuantity(
    id: number
  ) {
    setCartItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );
  }

  function decreaseQuantity(
    id: number
  ) {
    setCartItems((previous) =>
      previous
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity:
                  item.quantity - 1,
              }
            : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  }

  function clearCart() {
    setCartItems([]);

    if (!storageKey) {
      return;
    }

    try {
      localStorage.removeItem(
        storageKey
      );
    } catch (error) {
      console.error(
        "Failed to clear cart:",
        error
      );
    }
  }

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}