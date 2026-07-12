import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";
import { NextResponse } from "next/server";

// ==============================
// GET ALL PRODUCTS (PUBLIC)
// ==============================

export async function GET() {
  try {
    const database = await prisma.$queryRawUnsafe(
      "SELECT DATABASE() AS databaseName"
    );

    const tables = await prisma.$queryRawUnsafe(
      "SHOW TABLES"
    );

    return NextResponse.json({
      database,
      tables,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: String(error),
      },
      {
        status: 500,
      }
    );
  }
}

// ==============================
// CREATE PRODUCT (ADMIN ONLY)
// ==============================

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const body = await request.json();

    const {
      name,
      price,
      image,
      description,
      category,
      stock,
    } = body;

    if (
      !name?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !image?.trim()
    ) {
      return NextResponse.json(
        {
          message: "All fields are required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      Number.isNaN(Number(price)) ||
      Number(price) <= 0
    ) {
      return NextResponse.json(
        {
          message: "Price must be greater than zero.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      Number.isNaN(Number(stock)) ||
      Number(stock) < 0
    ) {
      return NextResponse.json(
        {
          message:
            "Stock cannot be negative.",
        },
        {
          status: 400,
        }
      );
    }

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        price: Number(price),
        image: image.trim(),
        description: description.trim(),
        category: category.trim(),
        stock: Number(stock),
      },
    });

    return NextResponse.json(product, {
      status: 201,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Failed to create product.",
      },
      {
        status: 500,
      }
    );
  }
}