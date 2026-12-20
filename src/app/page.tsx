"use client";

import { useEffect, useState } from "react";

import HeroSection from "@/components/HeroSection";
import ProductCard from "@/components/ProductCard";
import SearchBar from "@/components/SearchBar";

import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import Loading from "@/components/ui/Loading";
import SectionTitle from "@/components/ui/SectionTitle";

import Footer from "@/components/Footer";
import { Product } from "@/types/product";

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOption, setSortOption] = useState("default");

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products.");
        }

        const data = await response.json();
        setProducts(data);
      } catch {
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  if (loading) {
    return <Loading message="Loading products..." />;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-700">
          {error}
        </div>
      </main>
    );
  }

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "All" ? true : product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts];

  switch (sortOption) {
    case "lowToHigh":
      sortedProducts.sort((a, b) => a.price - b.price);
      break;
    case "highToLow":
      sortedProducts.sort((a, b) => b.price - a.price);
      break;
    case "nameAToZ":
    sortedProducts.sort((a,b) => a.name.localeCompare(b.name))
    break;
    case "nameZToA":
    sortedProducts.sort((a,b) => b.name.localeCompare(a.name))
    break;
    default:
      break;
  }

  const categories = ["All", "Laptops", "Phones", "Accessories"];

  return (
    <main>
      <section className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <HeroSection />
      </section>

      <section id="products" className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <SectionTitle
            title="Our Products"
            subtitle="Browse our premium collection of laptops, phones, and accessories."
            className="text-slate-900"
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Search</label>
                <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
              </div>

              <div className="min-w-0 lg:w-[260px]">
                <label htmlFor="sort-products" className="mb-2 block text-sm font-semibold text-slate-700">
                  Sort by
                </label>
                <select
                  id="sort-products"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-800 shadow-sm transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="default">Featured</option>
                  <option value="lowToHigh">Price: Low to High</option>
                  <option value="highToLow">Price: High to Low</option>
                  <option value="nameAToZ">Name: A to Z</option>
                  <option value="nameZToA">Name: Z to A</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <p className="mb-3 text-sm font-semibold text-slate-700">Categories</p>
              <div className="flex flex-wrap gap-2.5">
                {categories.map((category) => (
                  <Button
                    key={category}
                    type="button"
                    variant={selectedCategory === category ? "primary" : "outline"}
                    onClick={() => setSelectedCategory(category)}
                    className="min-h-10 rounded-full px-4 py-2.5 text-sm"
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            {sortedProducts.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try changing your search keyword or selected category."
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}