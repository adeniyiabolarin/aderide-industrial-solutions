import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function GET() {
  try {
    await requireAdmin();

    const admins = await prisma.user.findMany({
      where: {
        role: "ADMIN",
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return NextResponse.json({
      success: true,
      admins,
    });
  } catch (error) {
    console.error(
      "ADMIN CUSTOMERS LIST API ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load administrators.",
      },
      {
        status: 500,
      }
    );
  }
}