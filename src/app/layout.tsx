import type { Metadata } from "next";
import "./globals.css";
import {Toaster} from "sonner"


import { SessionProvider } from "next-auth/react";

import Navbar from "@/components/Navbar";

import { CartProvider } from "@/context/CartContext";
import { CheckoutProvider } from "@/context/checkoutContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";

import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: SITE.name,
  description: SITE.description,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <SessionProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>
                <CheckoutProvider>
                  <Navbar />

                  {children}
                  <Toaster position="top-right" />

                  {/* This is where the content of each page.tsx
                      will be rendered. The children prop represents
                      the page currently being displayed. */}

                </CheckoutProvider>
              </CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </SessionProvider>
      </body>
    </html>
  );
}