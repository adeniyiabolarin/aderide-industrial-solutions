import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/context/CartContext";
import { CheckoutProvider } from "@/context/checkoutContext";
import { WishlistProvider } from "@/context/WishlistContext";
import { AuthProvider } from "@/context/AuthContext";


export const metadata: Metadata = {
  title: "My Store",
  description: "Learning Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          <AuthProvider>

            <WishlistProvider>
            <CartProvider>
              <CheckoutProvider>
                <Navbar />

                {children}
                {/*This is where the 
            content of each page.tsx will be rendered. 
            The children prop represents the content of the
             page.tsx that is being 
            rendered within this layout. */}

              </CheckoutProvider>

            </CartProvider>

          </WishlistProvider>

          </AuthProvider>
        </SessionProvider>
      </body>
    </html>
  );
}