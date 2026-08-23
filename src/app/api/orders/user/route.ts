import { auth } from "@/auth";

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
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