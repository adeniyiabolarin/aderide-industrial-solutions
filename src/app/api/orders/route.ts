import { NextResponse } from "next/server";

import { auth } from "@/auth";

export async function POST() {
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

    return NextResponse.json(
      {
        success: false,
        message:
          "Payment orders must be created through payment initialization.",
      },
      {
        status: 405,
      }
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
