import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse } from "next/server";

interface RouteParams {
  params: Promise<{
    id: string;
  }>;
}

// ==============================
// GET SINGLE PRODUCT (PUBLIC)
// ==============================

export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(product);

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Failed to fetch product.",
      },
      {
        status: 500,
      }
    );
  }
}

// ==============================
// UPDATE PRODUCT (ADMIN ONLY)
// ==============================

export async function PATCH(
  request: Request,
  { params }: RouteParams
) {
  try {
    // Only admins can update products
    await requireAdmin();

    const { id } = await params;

    const productId = Number(id);

    const body = await request.json();

    const existingProduct =
      await prisma.product.findUnique({
        where: {
          id: productId,
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    const updatedProduct =
      await prisma.product.update({
        where: {
          id: productId,
        },
        data: {
          name: body.name,
          price: Number(body.price),
          image: body.image,
          description: body.description,
          category: body.category,
          stock: Number(body.stock),
        },
      });

    return NextResponse.json(updatedProduct);

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Failed to update product.",
      },
      {
        status: 500,
      }
    );
  }
}

// ==============================
// DELETE PRODUCT (ADMIN ONLY)
// ==============================

export async function DELETE(
  request: Request,
  { params }: RouteParams
) {
  try {
    // Only admins can delete products
    await requireAdmin();

    const { id } = await params;

    const productId = Number(id);

    const existingProduct =
      await prisma.product.findUnique({
        where: {
          id: productId,
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.orderitem.deleteMany({
        where: {
          productId,
        },
      });

      await tx.product.delete({
        where: {
          id: productId,
        },
      });
    });

    return NextResponse.json({
      message:
        "Product deleted successfully.",
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Failed to delete product.",
      },
      {
        status: 500,
      }
    );
  }
}