import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json(
        {
          success: false,
          message: "Paystack secret key is missing.",
        },
        {
          status: 500,
        }
      );
    }

    const body = await request.json();

    const {
      email,
      amount,
      customer,
    } = body;

    if (!email?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is required.",
        },
        {
          status: 400,
        }
      );
    }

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

    if (
      !amount ||
      Number(amount) <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid payment amount.",
        },
        {
          status: 400,
        }
      );
    }

    const paymentReference =
      `ORDER-${Date.now()}-${Math.floor(
        Math.random() * 100000
      )}`;

    const callbackUrl =
      process.env.PAYSTACK_CALLBACK_URL ||
      `${process.env.NEXTAUTH_URL}/payment-success`;

    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: Number(amount) * 100,
          reference: paymentReference,
          callback_url: callbackUrl,
          metadata: {
            customer,
          },
        }),
      }
    );

    const paystackData =
      await paystackResponse.json();

    if (
      !paystackResponse.ok ||
      !paystackData.status
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            paystackData.message ??
            "Unable to initialize payment.",
        },
        {
          status: paystackResponse.status,
        }
      );
    }

    return NextResponse.json({
      success: true,
      authorization_url:
        paystackData.data.authorization_url,
      access_code:
        paystackData.data.access_code,
      reference:
        paymentReference,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to initialize payment.",
      },
      {
        status: 500,
      }
    );
  }
}