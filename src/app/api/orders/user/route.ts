import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const email = searchParams.get("email")?.trim();

    if (!email) {
      return NextResponse.json(
        {
          message: "Email is required.",
        },
        {
          status: 400,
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