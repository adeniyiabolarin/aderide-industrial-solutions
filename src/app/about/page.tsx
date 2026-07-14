import Link from "next/link";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";

import { SITE } from "@/lib/site";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <SectionTitle
        title={`About ${SITE.name}`}
        subtitle={SITE.tagline}
      />

      <Card className="mb-10">

        <p className="text-lg leading-8 text-gray-600">
          <strong>{SITE.name}</strong> is a modern eCommerce platform
          dedicated to delivering a secure, reliable and enjoyable online
          shopping experience. We provide premium laptops, smartphones and
          accessories while combining trusted payment solutions, fast
          nationwide delivery and customer-focused service to ensure every
          purchase is seamless from start to finish.
        </p>

      </Card>

      <div className="grid gap-8 md:grid-cols-2">

        <Card>

          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            Our Mission
          </h2>

          <p className="leading-8 text-gray-600">
            To simplify online shopping by providing quality technology
            products, secure payments, dependable delivery and exceptional
            customer service that customers can trust every day.
          </p>

        </Card>

        <Card>

          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            Our Vision
          </h2>

          <p className="leading-8 text-gray-600">
            To become one of the most trusted and innovative eCommerce
            destinations by connecting customers with premium technology
            products through a secure and seamless shopping experience.
          </p>

        </Card>

      </div>

      <div className="mt-10">

        <Card>

          <h2 className="mb-8 text-3xl font-bold text-gray-800">
            Why Choose {SITE.name}?
          </h2>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">

            <div className="text-center">

              <div className="mb-3 text-5xl">
                🚚
              </div>

              <Badge variant="primary">
                Fast Delivery
              </Badge>

              <p className="mt-4 text-gray-600">
                Reliable nationwide delivery to your doorstep.
              </p>

            </div>

            <div className="text-center">

              <div className="mb-3 text-5xl">
                🔒
              </div>

              <Badge variant="success">
                Secure Payment
              </Badge>

              <p className="mt-4 text-gray-600">
                Safe and trusted checkout powered by Paystack.
              </p>

            </div>

            <div className="text-center">

              <div className="mb-3 text-5xl">
                ⭐
              </div>

              <Badge variant="warning">
                Premium Quality
              </Badge>

              <p className="mt-4 text-gray-600">
                Carefully selected products from trusted brands.
              </p>

            </div>

            <div className="text-center">

              <div className="mb-3 text-5xl">
                ❤️
              </div>

              <Badge variant="danger">
                Customer First
              </Badge>

              <p className="mt-4 text-gray-600">
                Your satisfaction remains our highest priority.
              </p>

            </div>

          </div>

        </Card>

      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

        <Card className="text-center">

          <h3 className="text-4xl font-extrabold text-blue-600">
            500+
          </h3>

          <p className="mt-3 text-gray-600">
            Products
          </p>

        </Card>

        <Card className="text-center">

          <h3 className="text-4xl font-extrabold text-green-600">
            2,000+
          </h3>

          <p className="mt-3 text-gray-600">
            Happy Customers
          </p>

        </Card>

        <Card className="text-center">

          <h3 className="text-4xl font-extrabold text-purple-600">
            98%
          </h3>

          <p className="mt-3 text-gray-600">
            Satisfaction Rate
          </p>

        </Card>

        <Card className="text-center">

          <h3 className="text-4xl font-extrabold text-red-600">
            24/7
          </h3>

          <p className="mt-3 text-gray-600">
            Customer Support
          </p>

        </Card>

      </div>

      <div className="mt-12 text-center">

        <Link href="/">

          <Button className="max-w-sm">
            Start Shopping
          </Button>

        </Link>

      </div>

    </main>
  );
}