import Link from "next/link";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionTitle from "@/components/ui/SectionTitle";
import Badge from "@/components/ui/Badge";

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <SectionTitle
        title="About My Store"
        subtitle="Providing quality products with secure online shopping."
      />

      <Card className="mb-10">

        <p className="text-lg leading-8 text-gray-600">
          My Store is a modern e-commerce platform designed to provide
          customers with a simple, fast and secure shopping experience.
          We carefully select quality products and combine them with
          reliable delivery and secure payment solutions.
        </p>

      </Card>

      <div className="grid gap-8 md:grid-cols-2">

        <Card>

          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            Our Mission
          </h2>

          <p className="leading-8 text-gray-600">
            Our mission is to make online shopping simple, affordable
            and accessible while maintaining excellent customer service
            and trustworthy transactions.
          </p>

        </Card>

        <Card>

          <h2 className="mb-4 text-2xl font-bold text-gray-800">
            Our Vision
          </h2>

          <p className="leading-8 text-gray-600">
            We aim to become one of the most trusted online shopping
            destinations by combining technology, quality products
            and customer satisfaction.
          </p>

        </Card>

      </div>

      <div className="mt-10">

        <Card>

          <h2 className="mb-8 text-3xl font-bold text-gray-800">
            Why Shop With Us?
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
                Reliable nationwide delivery.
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
                Safe checkout powered by Paystack.
              </p>

            </div>

            <div className="text-center">

              <div className="mb-3 text-5xl">
                ⭐
              </div>

              <Badge variant="warning">
                Quality Products
              </Badge>

              <p className="mt-4 text-gray-600">
                Carefully selected products.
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
                Customer satisfaction is our priority.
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