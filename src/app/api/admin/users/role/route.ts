import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function PATCH(request: Request) {
  try {
    // Ensure only admins can access this endpoint
    const currentAdmin = await requireAdmin();

    const body = await request.json();

    const { userId, role } = body;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (role !== "USER" && role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid role supplied.",
        },
        {
          status: 400,
        }
      );
    }

    // Find the selected user
    const user = await prisma.user.findUnique({
      where: {
        id: Number(userId),
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    // ===================================================
    // PROTECTION 1
    // Prevent an admin from removing their own privileges
    // ===================================================

    if (
      currentAdmin.id === user.id &&
      role === "USER"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "You cannot remove your own administrator privileges.",
        },
        {
          status: 400,
        }
      );
    }

    // ===================================================
    // PROTECTION 2
    // Prevent removing the last administrator
    // ===================================================

    if (
      user.role === "ADMIN" &&
      role === "USER"
    ) {
      const adminCount = await prisma.user.count({
        where: {
          role: "ADMIN",
        },
      });

      if (adminCount <= 1) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Cannot remove the last administrator.",
          },
          {
            status: 400,
          }
        );
      }
    }

    // Update the user's role
    await prisma.user.update({
      where: {
        id: Number(userId),
      },
      data: {
        role,
      },
    });

    return NextResponse.json({
      success: true,
      message: `User role updated to ${role}.`,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update user role.",
      },
      {
        status: 500,
      }
    );
  }
}