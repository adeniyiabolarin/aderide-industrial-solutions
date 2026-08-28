import { auth } from "@/auth";

import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const RECEIPT_ORDER_STATUSES = [
  "Paid",
  "Processing",
  "Shipped",
  "Delivered",
];

export async function GET(request: NextRequest) {
  try {
    /*
     * Authorization: the customer's email always comes from
     * the authenticated session. The email query parameter is
     * never trusted for authorization.
     */
    const session = await auth();

    const email = session?.user?.email?.trim();

    if (!email) {
      return NextResponse.json(
        {
          message: "Unauthorized.",
        },
        {
          status: 401,
        }
      );
    }

    const rawOrderId =
      request.nextUrl.searchParams.get("orderId");

    if (rawOrderId !== null) {
      const orderId = Number(rawOrderId);

      if (
        !Number.isSafeInteger(orderId) ||
        orderId <= 0
      ) {
        return NextResponse.json(
          { message: "Order not found." },
          { status: 404 }
        );
      }

      const order = await prisma.order.findFirst({
        where: {
          id: orderId,
          email,
          status: {
            in: RECEIPT_ORDER_STATUSES,
          },
          paymentreceipt: {
            is: {
              status: "FINALIZED",
            },
          },
        },
        select: {
          id: true,
          status: true,
          createdAt: true,
          customer: true,
          email: true,
          phone: true,
          deliveryAddress: true,
          city: true,
          state: true,
          totalPrice: true,
          orderitem: {
            select: {
              id: true,
              quantity: true,
              price: true,
              product: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      if (!order) {
        return NextResponse.json(
          { message: "Order not found." },
          { status: 404 }
        );
      }

      return NextResponse.json(order);
    }

    const orders = await prisma.order.findMany({
      where: {
        email,
      },

      orderBy: {
        createdAt: "desc",
      },

      include: {
        orderitem: {
          include: {
            product: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      {
        message: "Failed to fetch orders.",
      },
      {
        status: 500,
      }
    );
  }
}
