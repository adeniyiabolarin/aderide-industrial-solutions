"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
} from "react";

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

  const { wishlistItems } =
    useWishlist();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const navbarRef =
    useRef<HTMLElement>(null);

  useEffect(() => {
    function handleClickOutside(
      event: MouseEvent
    ) {
      if (
        menuOpen &&
        navbarRef.current &&
        !navbarRef.current.contains(
          event.target as Node
        )
      ) {
        setMenuOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, [menuOpen]);

  const totalItems = cartItems.reduce(
    (sum, item) =>
      sum + item.quantity,
    0
  );

  function closeMenu() {
    setMenuOpen(false);
  }

  async function handleLogout() {
    closeMenu();

    await logout();

    router.push("/");

    router.refresh();
  }

  const navLink =
    "text-sm font-medium text-slate-700 transition-colors duration-200 hover:text-blue-700";

  return (
    <nav
      ref={navbarRef}
      className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-sm shadow-sm"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex flex-col leading-none"
        >
          <span className="text-2xl font-extrabold tracking-tight text-blue-700 md:text-3xl">
            {SITE.name}
          </span>

          <span className="hidden text-[11px] font-medium text-slate-500 md:block">
            {SITE.tagline}
          </span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          <Link
            href="/"
            className={navLink}
          >
            Home
          </Link>

          <Link
            href="/about"
            className={navLink}
          >
            About
          </Link>

          <Link
            href="/contact"
            className={navLink}
          >
            Contact
          </Link>

          <Link
            href="/cart"
            className={`${navLink} inline-flex items-center gap-2`}
          >
            Cart
            <Badge>
              {totalItems}
            </Badge>
          </Link>

          <Link
            href="/wishlist"
            className={`${navLink} inline-flex items-center gap-2`}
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

        <button
          type="button"
          aria-label="Toggle navigation menu"
          onClick={() =>
            setMenuOpen(!menuOpen)
          }
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-2xl font-bold text-blue-700 shadow-sm transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-200 bg-white shadow-lg lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6">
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