"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

import { SITE } from "@/lib/site";

export default function Navbar() {
  const router = useRouter();

  const { user, logout } = useAuth();

  const { cartItems } = useCart();

  const { wishlistItems } = useWishlist();

  const [menuOpen, setMenuOpen] = useState(false);

  const totalItems = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    await logout();

    closeMenu();

    router.push("/");

    router.refresh();
  }

  const navLink =
    "font-medium text-gray-800 transition-colors duration-200 hover:text-blue-600";

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">

        <Link
          href="/"
          className="flex flex-col leading-none"
        >
          <span className="text-2xl font-extrabold tracking-tight text-blue-700 md:text-3xl">
            {SITE.name}
          </span>

          <span className="hidden text-xs font-medium text-gray-500 md:block">
            {SITE.tagline}
          </span>
        </Link>

        {/* Desktop Navigation */}

        <div className="hidden items-center gap-6 lg:flex">

          <Link href="/" className={navLink}>
            Home
          </Link>

          <Link href="/about" className={navLink}>
            About
          </Link>

          <Link href="/contact" className={navLink}>
            Contact
          </Link>

          <Link
            href="/cart"
            className={`${navLink} flex items-center gap-2`}
          >
            Cart
            <Badge>{totalItems}</Badge>
          </Link>

          <Link
            href="/wishlist"
            className={`${navLink} flex items-center gap-2`}
          >
            Wishlist

            <Badge variant="danger">
              {wishlistItems.length}
            </Badge>

          </Link>

          {!user ? (
            <>
              <Link href="/login">
                <Button variant="secondary">
                  Login
                </Button>
              </Link>

              <Link href="/register">
                <Button>
                  Register
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/profile"
                className={navLink}
              >
                Welcome, {user.name}
              </Link>

              {user.role === "ADMIN" && (
                <Link href="/admin">
                  <Button variant="success">
                    Admin Dashboard
                  </Button>
                </Link>
              )}

              <Button
                variant="danger"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className="
            rounded-lg
            border
            border-gray-300
            bg-white
            p-2
            text-3xl
            font-bold
            text-blue-700
            shadow-sm
            transition-all
            duration-200
            hover:bg-blue-50
            hover:text-blue-800
            hover:shadow-md
            focus:outline-none
            focus:ring-2
            focus:ring-blue-500
            lg:hidden
          "
        >
          {menuOpen ? "✕" : "☰"}
        </button>

      </div>

      {/* Mobile Navigation */}

      {menuOpen && (

        <div className="border-t border-gray-200 bg-white shadow-lg lg:hidden">

          <div className="flex flex-col gap-4 px-6 py-6">

            <Link
              href="/"
              onClick={closeMenu}
              className={navLink}
            >
              Home
            </Link>

            <Link
              href="/about"
              onClick={closeMenu}
              className={navLink}
            >
              About
            </Link>

            <Link
              href="/contact"
              onClick={closeMenu}
              className={navLink}
            >
              Contact
            </Link>

            <Link
              href="/cart"
              onClick={closeMenu}
              className={navLink}
            >
              Cart ({totalItems})
            </Link>

            <Link
              href="/wishlist"
              onClick={closeMenu}
              className={navLink}
            >
              Wishlist ({wishlistItems.length})
            </Link>

            {!user ? (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                >
                  <Button
                    variant="secondary"
                    className="w-full"
                  >
                    Login
                  </Button>
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                >
                  <Button className="w-full">
                    Register
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className={navLink}
                >
                  Welcome, {user.name}
                </Link>

                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={closeMenu}
                  >
                    <Button
                      variant="success"
                      className="w-full"
                    >
                      Admin Dashboard
                    </Button>
                  </Link>
                )}

                <Button
                  variant="danger"
                  className="w-full"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </>
            )}

          </div>

        </div>

      )}
    </nav>
  );
}