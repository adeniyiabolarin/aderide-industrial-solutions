import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

import ProductDetailsClient from "@/components/ProductDetailsClient";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductPage({
  params,
}: PageProps) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: {
      id: Number(id),
    },
  });

  if (!product) {
    notFound();
  }

  return (
    <ProductDetailsClient
      product={product}
    />
  );
}