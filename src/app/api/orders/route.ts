import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.email) {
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

    const email = session.user.email;

    const body = await request.json();

    const {
      customer,
      phone,
      address,
      city,
      state,
      paymentReference,
      items,
    } = body;

    // The delivery address may arrive under either
    // "deliveryAddress" or the checkout's current
    // "address" key. Values are never coerced.
    const deliveryAddress =
      body.deliveryAddress !== undefined
        ? body.deliveryAddress
        : address;

    // Delivery details are validated SERVER-SIDE
    // before any Pending order is created. Strings
    // must be real strings, trimmed and non-empty,
    // within reasonable length limits. Formatted
    // numbers such as +234... are accepted.

    if (
      typeof customer !== "string" ||
      customer.trim().length === 0 ||
      customer.trim().length > 120
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Customer name is required and must be at most 120 characters.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      typeof phone !== "string" ||
      phone.trim().length < 5 ||
      phone.trim().length > 30
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A valid phone number (5-30 characters) is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      typeof deliveryAddress !== "string" ||
      deliveryAddress.trim().length < 5 ||
      deliveryAddress.trim().length > 500
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A valid delivery address (5-500 characters) is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      typeof city !== "string" ||
      city.trim().length === 0 ||
      city.trim().length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "City is required and must be at most 100 characters.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      typeof state !== "string" ||
      state.trim().length === 0 ||
      state.trim().length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "State is required and must be at most 100 characters.",
        },
        {
          status: 400,
        }
      );
    }

    if (!paymentReference?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment reference is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Your cart is empty.",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================
    // VALIDATE CART BEFORE THE TRANSACTION
    // =====================================
    // Rejects malformed cart data before any
    // database work. Browser-supplied item prices
    // are ignored; product.price from Prisma
    // remains the authoritative order item price.

    const seenProductIds = new Set<number>();

    const validatedItems: {
      id: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const id = item?.id;

      const quantity = item?.quantity;

      // Strict JSON number validation.
      // Strings, booleans, null and other JSON
      // types are NEVER coerced into numbers.
      if (
        typeof id !== "number" ||
        !Number.isInteger(id) ||
        !Number.isSafeInteger(id) ||
        id <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid product ID in cart.",
          },
          {
            status: 400,
          }
        );
      }

      // Rejects strings, booleans, null, zero,
      // negatives, decimals, NaN and other
      // invalid quantities.
      if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid quantity. Quantities must be positive whole numbers.",
          },
          {
            status: 400,
          }
        );
      }

      // Reject duplicate product IDs instead of
      // counting the same product twice.
      if (seenProductIds.has(id)) {
        return NextResponse.json(
          {
            success: false,
            message: "Duplicate product in cart.",
          },
          {
            status: 400,
          }
        );
      }

      seenProductIds.add(id);

      validatedItems.push({
        id,
        quantity,
      });
    }

    const existingOrder = await prisma.order.findFirst({
      where: {
        paymentReference,
      },
    });

    if (existingOrder) {
      return NextResponse.json({
        success: true,
        order: existingOrder,
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      let totalPrice = 0;

      const orderItems: {
        productId: number;
        quantity: number;
        price: number;
      }[] = [];

      for (const item of validatedItems) {
        const product = await tx.product.findUnique({
          where: {
            id: item.id,
          },
        });

        if (!product) {
          throw new Error(
            `Product ${item.id} not found.`
          );
        }

        if (product.stock < item.quantity) {
          throw new Error(
            `${product.name} has only ${product.stock} item(s) remaining.`
          );
        }

        totalPrice +=
          product.price * item.quantity;

        orderItems.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });
      }

      const newOrder = await tx.order.create({
        data: {
          customer,
          email,
          phone: phone.trim(),
          deliveryAddress: deliveryAddress.trim(),
          city: city.trim(),
          state: state.trim(),
          totalPrice,
          paymentReference,
          status: "Pending",
        },
      });

      // PHASE 2: Creating a Pending order NO LONGER
      // decrements inventory. Stock is reduced ONLY
      // after independently verified payment
      // finalization in /api/paystack/verify.

      for (const item of orderItems) {
        await tx.orderitem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          },
        });
      }

      return newOrder;
    },
    {
      timeout: 20000, // 20 seconds
    });

    return NextResponse.json({
      success: true,
      order,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create order.",
      },
      {
        status: 500,
      }
    );
  }
}