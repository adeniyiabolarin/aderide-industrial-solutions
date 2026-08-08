"use client";

import Link from "next/link";

import { SITE } from "@/lib/site";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-blue-800 to-indigo-900
                         text-white shadow-2xl lg:rounded-3xl">

      {/* Background Blur */}

      <div className="absolute -left-24 top-0 h-72 w-75 rounded-full bg-red-500/20 blur-3xl" />

      <div className="absolute -right-24 bottom-0 h-200 w-72 rounded-full bg-cyan-400/20 blur-3xl" />

      <div className="relative z-10 grid gap-10 px-6 py-14 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:py-24">

        {/* Left Side */}

        <div className="flex flex-col justify-center">

          <span className="mb-5 inline-flex w-fit rounded-full bg-yellow-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-slate-900 sm:px-5 sm:text-sm">

            🔥 Summer Mega Sale

          </span>

          <h1 className="text-4xl font-black leading-tight sm:text-5xl lg:text-7xl">

            Welcome to

            <br />

            {SITE.name}

            <br />

            Premium Technology

          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-blue-100 sm:text-lg">

            {SITE.tagline}. Shop premium laptops, smartphones and accessories
            with secure online payment, nationwide delivery and exceptional
            customer support.

          </p>

          <div className="mt-8 flex flex-wrap gap-4 sm:mt-10">

            <Link
              href="#products"
              className="rounded-xl bg-white px-7 py-3 font-bold text-blue-700 shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-gray-100"
            >
              Shop Now
            </Link>

            <Link
              href="/about"
              className="rounded-xl border border-white/40 px-7 py-3 font-bold transition duration-300 hover:bg-white/10"
            >
              Learn More
            </Link>

          </div>

        </div>

        {/* Right Side */}

        <div className="flex items-center justify-center">

          <div className="w-full max-w-sm rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl sm:max-w-md sm:p-8">

            <p className="text-sm uppercase tracking-[6px] text-blue-200">
              {SITE.name.toUpperCase()}
            </p>

            <h2 className="mt-3 text-4xl font-black text-yellow-300 sm:text-5xl">

              50% OFF

            </h2>

            <p className="mt-2 text-blue-100">

              Limited Time Offer

            </p>

            <div className="mt-8 space-y-4">

              <div className="flex items-center gap-4 rounded-xl bg-white/10 p-3 sm:p-4">

                <span className="text-2xl sm:text-3xl">
                  🚚
                </span>

                <div>

                  <h3 className="font-bold">
                    Fast Delivery
                  </h3>

                  <p className="text-sm text-blue-100">
                    Nationwide shipping
                  </p>

                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-white/10 p-3 sm:p-4">

                <span className="text-2xl sm:text-3xl">
                  🔒
                </span>

                <div>

                  <h3 className="font-bold">
                    Secure Payment
                  </h3>

                  <p className="text-sm text-blue-100">
                    Safe online checkout
                  </p>

                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-white/10 p-3 sm:p-4">

                <span className="text-2xl sm:text-3xl">
                  ⭐
                </span>

                <div>

                  <h3 className="font-bold">
                    Premium Products
                  </h3>

                  <p className="text-sm text-blue-100">
                    Carefully selected products
                  </p>

                </div>

              </div>

              <div className="flex items-center gap-4 rounded-xl bg-white/10 p-3 sm:p-4">

                <span className="text-2xl sm:text-3xl">
                  💬
                </span>

                <div>

                  <h3 className="font-bold">
                    24/7 Support
                  </h3>

                  <p className="text-sm text-blue-100">
                    We&apos;re always available
                  </p>

                </div>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  );
}