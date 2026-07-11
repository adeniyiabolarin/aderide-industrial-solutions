import { NextRequest, NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const reference =
      request.nextUrl.searchParams.get("reference");

    if (!reference) {
      return NextResponse.json(
        {
          success: false,
          message: "Reference is required.",
        },
        {
          status: 400,
        }
      );
    }

    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment verification failed.",
        },
        {
          status: 400,
        }
      );
    }

    if (result.data.status !== "success") {
      return NextResponse.json(
        {
          success: false,
          message: "Payment was not successful.",
        },
        {
          status: 400,
        }
      );
    }

    const order = await prisma.order.findFirst({
      where: {
        paymentReference: reference,
      },
    });

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (order.status === "Paid") {
      return NextResponse.json({
        success: true,
        message: "Payment already verified.",
        order,
      });
    }

    const amountPaid =
      result.data.amount / 100;

    if (amountPaid !== order.totalPrice) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment amount mismatch.",
        },
        {
          status: 400,
        }
      );
    }

    const updatedOrder =
      await prisma.order.update({
        where: {
          id: order.id,
        },
        data: {
          status: "Paid",
        },
      });

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment.",
      },
      {
        status: 500,
      }
    );
  }
}