import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    // =====================================
    // STEP 1 - AUTHENTICATE THE USER
    // =====================================
    // The authenticated session email is the ONLY
    // trusted identity for Paystack initialization.
    // An email supplied by the browser is never trusted.

    const session = await auth();

    const email = session?.user?.email;

    if (!email) {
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
      customer,
      phone,
      address,
      city,
      state,
      items,
    } = body;

    // The delivery address may arrive under either
    // "deliveryAddress" or the checkout's current
    // "address" key. Values are never coerced.
    const deliveryAddress =
      body.deliveryAddress !== undefined
        ? body.deliveryAddress
        : address;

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

    // Delivery details are validated SERVER-SIDE.
    // Strings must be real strings, trimmed and
    // non-empty, within reasonable length limits.
    // Formatted numbers such as +234... are accepted.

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

    // =====================================
    // STEP 2 - VALIDATE THE CART
    // =====================================
    // The browser sends only product IDs and quantities.
    // Prices and the payable amount are determined
    // exclusively on the server.

    if (
      !Array.isArray(items) ||
      items.length === 0
    ) {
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

    const seenProductIds =
      new Set<number>();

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
            message:
              "Invalid product ID in cart.",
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
            message:
              "Duplicate product in cart.",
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

    // =====================================
    // STEP 3 - LOAD PRODUCTS FROM DATABASE
    // =====================================
    // One query for all requested product IDs.

    const products =
      await prisma.product.findMany({
        where: {
          id: {
            in: [...seenProductIds],
          },
        },
      });

    if (
      products.length !==
      validatedItems.length
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "One or more products in your cart could not be found.",
        },
        {
          status: 400,
        }
      );
    }

    const productMap = new Map(
      products.map((product) => [
        product.id,
        product,
      ])
    );

    // =====================================
    // STEP 4 - VERIFY STOCK AND CALCULATE TOTAL
    // =====================================
    // The total is calculated exclusively using
    // DATABASE product.price x validated quantity.
    // Browser-supplied prices have no effect here.

    let totalPrice = 0;

    for (const item of validatedItems) {
      const product = productMap.get(
        item.id
      );

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message:
              "One or more products in your cart could not be found.",
          },
          {
            status: 400,
          }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          {
            success: false,
            message: `${product.name} has only ${product.stock} item(s) remaining.`,
          },
          {
            status: 400,
          }
        );
      }

      totalPrice +=
        product.price * item.quantity;
    }

    if (
      !Number.isSafeInteger(totalPrice) ||
      totalPrice <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to calculate a valid order total.",
        },
        {
          status: 400,
        }
      );
    }

    const amountInKobo = totalPrice * 100;

    if (
      !Number.isSafeInteger(amountInKobo) ||
      amountInKobo <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Unable to calculate a valid payment amount.",
        },
        {
          status: 400,
        }
      );
    }

    // =====================================
    // STEP 5 - RESOLVE CALLBACK URL SAFELY
    // =====================================
    // Never initialize a transaction with an
    // invalid callback such as undefined/payment-success.

    const configuredCallbackUrl =
      process.env.PAYSTACK_CALLBACK_URL ||
      (process.env.NEXTAUTH_URL
        ? `${process.env.NEXTAUTH_URL}/payment-success`
        : undefined);

    let callbackUrl: string | undefined;

    if (configuredCallbackUrl) {
      try {
        const parsedCallbackUrl =
          new URL(configuredCallbackUrl);

        // Accept only syntactically valid
        // http:/https: URLs. No hostname is hardcoded.
        if (
          parsedCallbackUrl.protocol === "http:" ||
          parsedCallbackUrl.protocol === "https:"
        ) {
          callbackUrl = configuredCallbackUrl;
        }
      } catch {
        // Invalid callback URL — handled below.
      }
    }

    if (!callbackUrl) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Payment callback is not configured. Please contact support.",
        },
        {
          status: 500,
        }
      );
    }

    // =====================================
    // STEP 6 - INITIALIZE PAYSTACK (TEST)
    // =====================================

    const paymentReference =
      `ORDER-${Date.now()}-${Math.floor(
        Math.random() * 100000
      )}`;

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
          amount: amountInKobo, // Paystack expects the amount in kobo
          currency: "NGN",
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