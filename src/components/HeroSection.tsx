"use client";

import Link from "next/link";

import { SITE } from "@/lib/site";

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-blue-100 bg-gradient-to-br from-slate-950 via-blue-900 to-blue-700 text-white shadow-[0_20px_60px_-28px_rgba(30,64,175,0.8)]">
      <div className="absolute -left-12 top-10 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-12 right-0 h-52 w-52 rounded-full bg-cyan-300/20 blur-3xl" />

      <div className="relative z-10 grid gap-8 px-5 py-6 sm:px-6 sm:py-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:px-8 lg:py-10">
        <div className="flex flex-col justify-center">
          <span className="mb-4 inline-flex w-fit rounded-full bg-amber-300/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-900">
            Trusted by modern shoppers
          </span>

          <h1 className="max-w-xl text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            Premium tech for everyday living.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
            {SITE.tagline}. Discover reliable laptops, smartphones, and accessories chosen for performance, comfort, and everyday value.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="#products"
              className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700"
            >
              Shop Now
            </Link>

            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-700"
            >
              Learn More
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-white/8 p-4 backdrop-blur-sm sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-blue-100/80">
              {SITE.name.toUpperCase()}
            </p>

            <div className="mt-3 flex items-end gap-2">
              <span className="text-4xl font-black tracking-tight text-amber-300 sm:text-5xl">50%</span>
              <span className="pb-1 text-sm font-medium text-blue-100">OFF</span>
            </div>

            <p className="mt-2 text-sm text-blue-100">Limited-time deals on curated essentials</p>

            <div className="mt-5 space-y-3">
              {[
                ["🚚", "Fast delivery", "Nationwide shipping"],
                ["🔒", "Secure payment", "Safe online checkout"],
                ["⭐", "Premium picks", "Curated for modern living"],
                ["💬", "Expert support", "Friendly help, always"],
              ].map(([emoji, title, description]) => (
                <div key={title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-xl shadow-inner">{emoji}</span>
                  <div>
                    <h2 className="text-sm font-semibold text-white">{title}</h2>
                    <p className="text-xs text-blue-100">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}