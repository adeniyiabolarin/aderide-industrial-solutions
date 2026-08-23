import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

const ADMIN_ROLE = "ADMIN";
const CUSTOMER_ROLE = "USER";

export async function PATCH(request: Request) {
  try {
    await requireAdmin();

    const body = await request.json();

    const customerId = Number(body.customerId);
    const adminId = Number(body.adminId);

    if (
      !Number.isInteger(customerId) ||
      customerId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid customer ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !Number.isInteger(adminId) ||
      adminId <= 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid administrator ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Verify both users in one database operation.
     *
     * The customer must be a normal registered USER,
     * while the person receiving responsibility must be
     * an ADMIN.
     */
    const [customer, administrator] =
      await Promise.all([
        prisma.user.findUnique({
          where: {
            id: customerId,
          },
          select: {
            id: true,
            name: true,
            role: true,
          },
        }),

        prisma.user.findUnique({
          where: {
            id: adminId,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        }),
      ]);

    if (!customer) {
      return NextResponse.json(
        {
          success: false,
          message: "Customer not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (customer.role !== CUSTOMER_ROLE) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Only registered customers can be assigned.",
        },
        {
          status: 400,
        }
      );
    }

    if (!administrator) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (administrator.role !== ADMIN_ROLE) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Customer responsibility can only be assigned to an administrator.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Keep only one active administrator responsible for
     * a customer at any given time.
     *
     * Existing active assignments are deactivated first.
     */
    await prisma.$transaction([
      prisma.customerAssignment.updateMany({
        where: {
          customerId,
          active: true,
        },
        data: {
          active: false,
        },
      }),

      prisma.customerAssignment.create({
        data: {
          customerId,
          adminId,
          active: true,
        },
        select: {
          id: true,
          customerId: true,
          adminId: true,
          active: true,
          createdAt: true,
          admin: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        message:
          "Customer has been assigned successfully.",
      },
      {
        status: 200,
      }
    );
  } catch (error) {
    console.error(
      "CUSTOMER ASSIGNMENT API ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Unable to assign customer.",
      },
      {
        status: 500,
      }
    );
  }
}