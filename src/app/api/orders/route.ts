import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

type OrderItemInput = {
  productId: number;
  quantity: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    const sessionEmail = session?.user?.email?.trim();

    if (!sessionEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login first.",
        },
        {
          status: 401,
        }
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    if (!isRecord(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid order request." },
        { status: 400 }
      );
    }

    const customer =
      typeof body.customer === "string" ? body.customer.trim() : "";
    const email =
      body.email === undefined
        ? sessionEmail
        : typeof body.email === "string"
          ? body.email.trim()
          : "";
    const phone =
      typeof body.phone === "string" ? body.phone.trim() : "";
    const addressValue = body.deliveryAddress ?? body.address;
    const deliveryAddress =
      typeof addressValue === "string" ? addressValue.trim() : "";
    const city = typeof body.city === "string" ? body.city.trim() : "";
    const state = typeof body.state === "string" ? body.state.trim() : "";

    if (!customer || customer.length > 120) {
      return NextResponse.json(
        { success: false, message: "A valid customer name is required." },
        { status: 400 }
      );
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "A valid email address is required." },
        { status: 400 }
      );
    }

    if (phone.length < 5 || phone.length > 30) {
      return NextResponse.json(
        { success: false, message: "A valid phone number is required." },
        { status: 400 }
      );
    }

    if (deliveryAddress.length < 5 || deliveryAddress.length > 500) {
      return NextResponse.json(
        { success: false, message: "A valid delivery address is required." },
        { status: 400 }
      );
    }

    if (!city || city.length > 100 || !state || state.length > 100) {
      return NextResponse.json(
        { success: false, message: "Valid city and state are required." },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Your cart is empty." },
        { status: 400 }
      );
    }

    const seenProductIds = new Set<number>();
    const items: OrderItemInput[] = [];

    for (const item of body.items) {
      if (!isRecord(item)) {
        return NextResponse.json(
          { success: false, message: "Invalid product in order." },
          { status: 400 }
        );
      }

      const { productId, quantity } = item;

      if (
        typeof productId !== "number" ||
        !Number.isSafeInteger(productId) ||
        productId <= 0 ||
        typeof quantity !== "number" ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Product IDs and quantities must be positive whole numbers.",
          },
          { status: 400 }
        );
      }

      if (seenProductIds.has(productId)) {
        return NextResponse.json(
          { success: false, message: "Duplicate product in order." },
          { status: 400 }
        );
      }

      seenProductIds.add(productId);
      items.push({ productId, quantity });
    }

    const result = await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({
        where: { id: { in: items.map((item) => item.productId) } },
      });

      if (products.length !== items.length) {
        return {
          success: false as const,
          message: "One or more products could not be found.",
        };
      }

      const productsById = new Map(
        products.map((product) => [product.id, product])
      );
      const orderItems: Array<{
        productId: number;
        quantity: number;
        price: number;
      }> = [];
      let totalPrice = 0;

      for (const item of items) {
        const product = productsById.get(item.productId);

        if (!product) {
          return {
            success: false as const,
            message: "One or more products could not be found.",
          };
        }

        if (item.quantity > product.stock) {
          return {
            success: false as const,
            message: `${product.name} has only ${product.stock} item(s) remaining.`,
          };
        }

        if (!Number.isSafeInteger(product.price) || product.price <= 0) {
          return {
            success: false as const,
            message: "A product has an invalid price.",
          };
        }

        totalPrice += product.price * item.quantity;
        if (!Number.isSafeInteger(totalPrice)) {
          return {
            success: false as const,
            message: "Unable to calculate a valid order total.",
          };
        }

        orderItems.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });
      }

      if (totalPrice <= 0) {
        return {
          success: false as const,
          message: "Unable to calculate a valid order total.",
        };
      }

      const order = await tx.order.create({
        data: {
          customer,
          email,
          ownerEmail: sessionEmail.toLowerCase(),
          phone,
          deliveryAddress,
          city,
          state,
          totalPrice,
          status: "Awaiting Quote",
          orderitem: {
            create: orderItems.map(({ productId, quantity, price }) => ({
              quantity,
              price,
              product: { connect: { id: productId } },
            })),
          },
        },
        include: {
          orderitem: {
            include: {
              product: { select: { name: true } },
            },
          },
        },
      });

      return { success: true as const, order };
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { orderId: result.order.id, order: result.order },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to process the order request.",
      },
      {
        status: 500,
      }
    );
  }
}
