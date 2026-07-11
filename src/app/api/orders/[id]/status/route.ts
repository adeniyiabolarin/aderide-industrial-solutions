import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

const validStatuses = [
  "Pending",
  "Paid",
  "Processing",
  "Delivered",
  "Cancelled",
] as const;

type OrderStatus =
  (typeof validStatuses)[number];

export async function PATCH(
  request: Request,
  { params }: Props
) {
  try {
    await requireAdmin();

    const { id } = await params;

    const orderId = Number(id);

    if (Number.isNaN(orderId)) {
      return NextResponse.json(
        {
          message: "Invalid order ID.",
        },
        {
          status: 400,
        }
      );
    }

    const body = await request.json();

    const status =
      body.status as OrderStatus;

    if (
      !status ||
      !validStatuses.includes(status)
    ) {
      return NextResponse.json(
        {
          message:
            "Invalid order status.",
        },
        {
          status: 400,
        }
      );
    }

    const existingOrder =
      await prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!existingOrder) {
      return NextResponse.json(
        {
          message: "Order not found.",
        },
        {
          status: 404,
        }
      );
    }

    const updatedOrder =
      await prisma.order.update({
        where: {
          id: orderId,
        },
        data: {
          status,
        },
      });

    return NextResponse.json({
      success: true,
      message:
        "Order status updated successfully.",
      order: updatedOrder,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Failed to update order.",
      },
      {
        status: 500,
      }
    );
  }
}