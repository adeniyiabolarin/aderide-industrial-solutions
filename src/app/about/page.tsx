import Link from "next/link";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SectionTitle
        title={`About ${SITE.name}`}
        subtitle={SITE.tagline}
        className="text-slate-900"
      />

      <Card className="mb-8 border-slate-200 shadow-sm">
        <p className="text-base leading-8 text-slate-600 sm:text-lg">
          <strong className="font-semibold text-slate-900">{SITE.name}</strong> is a modern e-commerce platform dedicated to delivering a secure, reliable, and enjoyable online shopping experience. We provide premium laptops, smartphones, and accessories while combining trusted payment solutions, fast nationwide delivery, and customer-focused service to ensure every purchase feels seamless from start to finish.
        </p>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-slate-200">
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-slate-900">Our mission</h2>
          <p className="text-base leading-8 text-slate-600">
            To simplify online shopping by providing quality technology products, secure payments, dependable delivery, and exceptional customer service that customers can trust every day.
          </p>
        </Card>

        <Card className="border-slate-200">
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-slate-900">Our vision</h2>
          <p className="text-base leading-8 text-slate-600">
            To become one of the most trusted and innovative e-commerce destinations by connecting customers with premium technology products through a secure and seamless shopping experience.
          </p>
        </Card>
      </div>

      <div className="mt-8">
        <Card className="border-slate-200">
          <h2 className="mb-7 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Why choose {SITE.name}?</h2>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {[
              ["🚚", "Fast delivery", "Reliable nationwide delivery to your doorstep.", "primary"],
              ["🔒", "Secure payment", "Safe and trusted checkout powered by Paystack.", "success"],
              ["⭐", "Premium quality", "Carefully selected products from trusted brands.", "warning"],
              ["❤️", "Customer first", "Your satisfaction remains our highest priority.", "danger"],
            ].map(([emoji, title, copy, variant]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center">
                <div className="mb-3 text-4xl">{emoji}</div>
                <Badge variant={variant as "primary" | "success" | "warning" | "danger"}>{title}</Badge>
                <p className="mt-4 text-sm leading-7 text-slate-600">{copy}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["500+", "Products", "text-blue-700"],
          ["2,000+", "Happy customers", "text-emerald-700"],
          ["98%", "Satisfaction rate", "text-violet-700"],
          ["24/7", "Customer support", "text-red-700"],
        ].map(([value, label, colorClass]) => (
          <Card key={label} className="border-slate-200 text-center">
            <h3 className={`text-3xl font-black tracking-tight sm:text-4xl ${colorClass}`}>{value}</h3>
            <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link href="/">
          <Button className="min-h-12 w-full max-w-xs">Start shopping</Button>
        </Link>
      </div>
    </main>
  );
}