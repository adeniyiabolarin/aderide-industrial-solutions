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
      paymentReference,
      items,
    } = body;

    if (!customer?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer name is required.",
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

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: {
            id: Number(item.id),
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
          totalPrice,
          paymentReference,
          status: "Pending",
        },
      });

      for (const item of orderItems) {
        await tx.orderitem.create({
          data: {
            orderId: newOrder.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          },
        });

        await tx.product.update({
          where: {
            id: item.productId,
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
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