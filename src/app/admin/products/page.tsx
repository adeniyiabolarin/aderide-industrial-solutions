import Link from "next/link";
import Image from "next/image";

import { requireAdmin } from "@/lib/requireAdmin";
import { prisma } from "@/lib/prisma";

import {
  Badge,
  Button,
  EmptyState,
  SectionTitle,
  Table,
} from "@/components/ui";

import AdminSearchBar from "@/components/AdminSearchBar";
import DeleteProductButton from "@/components/DeleteProductButton";

import { formatCurrency } from "@/lib/formatCurrency";
import {
  capitalize,
  truncate,
} from "@/lib/utils";

interface AdminProductsPageProps {
  searchParams: Promise<{
    page?: string;
    search?: string;
  }>;
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  await requireAdmin();

  const params = await searchParams;

  const currentPage = Math.max(
    Number(params.page ?? "1"),
    1
  );

  const search = params.search?.trim() ?? "";

  const pageSize = 10;

  const where = search
    ? {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            category: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            description: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }
    : {};

  const [
    totalProducts,
    products,
    totalStock,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count({
      where,
    }),

    prisma.product.findMany({
      where,
      orderBy: {
        id: "desc",
      },
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),

    prisma.product.aggregate({
      _sum: {
        stock: true,
      },
    }),

    prisma.product.count({
      where: {
        stock: {
          lte: 5,
        },
      },
    }),
  ]);

  const totalPages = Math.max(
    Math.ceil(totalProducts / pageSize),
    1
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <SectionTitle
          title="Product Management"
          subtitle={`${totalProducts} product${totalProducts === 1 ? "" : "s"} available`}
          className="text-slate-900"
        />

        <Link href="/admin/add-product">
          <Button className="min-h-12 w-auto px-6">
            + Add Product
          </Button>
        </Link>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Products
          </p>

          <h2 className="mt-3 text-3xl font-black text-blue-700 sm:text-4xl">
            {totalProducts}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Inventory
          </p>

          <h2 className="mt-3 text-3xl font-black text-emerald-700 sm:text-4xl">
            {totalStock._sum.stock ?? 0}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Low Stock
          </p>

          <h2 className="mt-3 text-3xl font-black text-red-600 sm:text-4xl">
            {lowStockProducts}
          </h2>
        </div>
      </div>

      <AdminSearchBar
        defaultValue={search}
        placeholder="Search by name, category or description..."
      />

      {search && (
        <div className="mb-6 mt-4">
          <Badge variant="warning">
            Searching for &quot;{search}&quot;
          </Badge>
        </div>
      )}

      {products.length === 0 ? (
        <EmptyState
          icon="📦"
          title="No Products Found"
          description={
            search
              ? "No products matched your search."
              : "Start by adding your first product."
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <Table>
              <thead className="bg-slate-100">
                <tr>
                  <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Image
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Product
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Category
                  </th>

                  <th className="px-5 py-4 text-left text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Price
                  </th>

                  <th className="px-5 py-4 text-center text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Stock
                  </th>

                  <th className="px-5 py-4 text-center text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Status
                  </th>

                  <th className="px-5 py-4 text-center text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr
                    key={product.id}
                    className="border-t border-slate-200 transition hover:bg-slate-50 odd:bg-white even:bg-slate-50/60"
                  >
                    <td className="px-5 py-4">
                      <div className="relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm">
                        <Image
                          src={
                            product.image ||
                            "/placeholder-product.png"
                          }
                          alt={product.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div>
                        <p className="font-bold">
                          {truncate(product.name, 40)}
                        </p>

                        <p className="text-sm text-gray-500">
                          Product ID #{product.id}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <Badge variant="primary">
                        {capitalize(product.category)}
                      </Badge>
                    </td>

                    <td className="px-5 py-4 font-bold text-green-700">
                      {formatCurrency(product.price)}
                    </td>

                    <td className="px-5 py-4 text-center font-bold">
                      {product.stock}
                    </td>

                    <td className="px-5 py-4 text-center">
                      {product.stock === 0 ? (
                        <Badge variant="danger">
                          Out of Stock
                        </Badge>
                      ) : product.stock <= 5 ? (
                        <Badge variant="warning">
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="success">
                          In Stock
                        </Badge>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-3">
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                        >
                          <Button
                            variant="secondary"
                            className="w-auto"
                          >
                            Edit
                          </Button>
                        </Link>

                        <DeleteProductButton
                          productId={product.id}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <Link
                href={`/admin/products?page=${currentPage - 1}&search=${encodeURIComponent(search)}`}
              >
                <Button
                  variant="secondary"
                  className="w-auto"
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
              </Link>

              <Badge>
                Page {currentPage} of {totalPages}
              </Badge>

              <Link
                href={`/admin/products?page=${currentPage + 1}&search=${encodeURIComponent(search)}`}
              >
                <Button
                  variant="secondary"
                  className="w-auto"
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </Link>
            </div>
          )}
        </>
      )}
    </main>
  );
}