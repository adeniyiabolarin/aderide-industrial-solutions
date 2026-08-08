"use client";

import { useEffect, useState } from "react";

import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import SearchBar from "@/components/SearchBar";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Loading from "@/components/ui/Loading";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";

import { Product } from "@/types/product";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] =
    useState("");

  const [
    selectedCategory,
    setSelectedCategory,
  ] = useState("All");

  const [sortOption, setSortOption] =
    useState("default");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(
          "/api/products"
        );

        if (!response.ok) {
          throw new Error(
            "Failed to fetch products."
          );
        }

        const data =
          await response.json();

        setProducts(data);
      } catch {
        setError(
          "Failed to load products."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <Loading message="Loading Products..." />
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold text-red-600">
          {error}
        </h1>
      </main>
    );
  }

  const filteredProducts =
    products.filter((product) => {
      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );
//(ByNIyi) filter any product name and any other searchTerm that can 
// be present

      const matchesCategory =
        selectedCategory === "All"
          ? true
          : product.category ===
            selectedCategory;
// (ByNIyi) product.category ===selectedCategory; any other category among
// the All, Laptops, Phones, Accessories can be selected and filtered
      return (
        matchesSearch &&
        matchesCategory
//Return true only if both matchesSearch and 
// matchesCategory are true; 
// otherwise, return false.
      );
    });

  const sortedProducts = [
    ...filteredProducts,
  ];

  switch (sortOption) {
    case "lowToHigh":
      sortedProducts.sort(
        (a, b) => a.price - b.price
      );
      break;

    case "highToLow":
      sortedProducts.sort(
        (a, b) => b.price - a.price
      );
      break;

    default:
      break;
  }

  const categories = [
    "All",
    "Laptops",
    "Phones",
    "Accessories",
  ];

  return (
    <main className="min-h-screen bg-gray-50">

      {/* Hero Section */}

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        <HeroSection />

      </section>

      {/* Products Section */}

      <section
        id="products"
        className="border-t bg-white"
      >

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

          <SectionTitle
            title="Our Products"
            subtitle="Browse our premium collection of laptops, phones and accessories."
          />

          {/* Categories */}

          <div className="mt-8 flex flex-wrap gap-3">

            {categories.map((category) => (

              <Button
                key={category}
                variant={
                  selectedCategory ===
                  category
                    ? "primary"
                    : "outline"
                }
                onClick={() =>
                  setSelectedCategory(
                    category
                  )
                }
              >
                {category}
              </Button>

            ))}

          </div>

          {/* Search */}

          <div className="mt-8">

            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={
                setSearchTerm
              }
            />

          </div>

          {/* Sort */}

          <div className="mt-6 flex justify-end">

            <select
              value={sortOption}
              onChange={(e) =>
                setSortOption(
                  e.target.value
                )
              }
              className="rounded-xl border border-gray-300 bg-white px-4 py-3 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="default">
                Sort Products
              </option>

              <option value="lowToHigh">
                Price: Low to High
              </option>

              <option value="highToLow">
                Price: High to Low
              </option>

            </select>

          </div>

          {/* Products */}

          <div className="mt-10">

            {sortedProducts.length ===
            0 ? (

              <EmptyState
                title="No products found"
                description="Try changing your search keyword or selected category."
              />

            ) : (

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {sortedProducts.map(
                  (product) => (

                    <ProductCard
                      key={product.id}
                      product={product}
                    />

                  )
                )}

              </div>

            )}

          </div>

        </div>

      </section>

      {/* Footer */}

      <footer className="border-t bg-slate-900 text-gray-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">

          <div>
            <h2 className="text-2xl font-bold text-white">
              {SITE.name}
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-400">
              {SITE.description}
            </p>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white">
              Quick Links
            </h3>

            <ul className="mt-4 space-y-2 text-sm">

              <li>
                <a
                  href="/"
                  className="transition hover:text-white"
                >
                  Home
                </a>
              </li>

              <li>
                <a
                  href="/about"
                  className="transition hover:text-white"
                >
                  About
                </a>
              </li>

              <li>
                <a
                  href="/contact"
                  className="transition hover:text-white"
                >
                  Contact
                </a>
              </li>

            </ul>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-white">
              Categories
            </h3>

            <ul className="mt-4 space-y-2 text-sm">

              <li>Laptops</li>

              <li>Phones</li>

              <li>Accessories</li>

            </ul>
          </div>

        </div>

        <div className="border-t border-slate-800 py-6 text-center text-sm text-gray-400">

          {SITE.copyright}

        </div>
      </footer>

    </main>
  );
}