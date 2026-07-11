import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import EditProductForm from "@/components/EditProductForm";

import EmptyState from "@/components/ui/EmptyState";
import SectionTitle from "@/components/ui/SectionTitle";
import ImageResources from "@/components/ImageResources";

interface EditProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {

   await requireAdmin();
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: {
      id: Number(id),
    },
  });

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <EmptyState
          icon="📦"
          title="Product Not Found"
          description="The product you are trying to edit does not exist."
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <SectionTitle
        title="Edit Product"
        subtitle="Update product details, inventory and image."
      />

      <EditProductForm product={product} />
      <ImageResources />
    </main>
  );
}