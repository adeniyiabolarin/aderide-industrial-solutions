import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function PATCH(request: Request) {
  try {
    const currentAdmin = await requireAdmin();

    const body = await request.json();

    const customerId = Number(body.customerId);
    const adminId =
      body.adminId === null ||
      body.adminId === undefined ||
      body.adminId === ""
        ? currentAdmin.id
        : Number(body.adminId);

    if (!Number.isInteger(customerId) || customerId <= 0) {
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

    if (!Number.isInteger(adminId) || adminId <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid admin ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const [customer, admin] = await Promise.all([
      prisma.user.findUnique({
        where: {
          id: customerId,
        },
        select: {
          id: true,
          role: true,
        },
      }),

      prisma.user.findUnique({
        where: {
          id: adminId,
        },
        select: {
          id: true,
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

    if (customer.role !== "USER") {
      return NextResponse.json(
        {
          success: false,
          message: "Only registered users can be assigned as customers.",
        },
        {
          status: 400,
        }
      );
    }

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Admin not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (admin.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "The selected user is not an administrator.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * The current authenticated administrator may assign a customer
     * to another administrator, but the assignment itself remains
     * protected by the admin-only endpoint.
     */

    const existingAssignment =
      await prisma.customerAssignment.findFirst({
        where: {
          customerId,
          active: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

    if (existingAssignment?.adminId === adminId) {
      return NextResponse.json({
        success: true,
        message: "Customer is already assigned to this administrator.",
      });
    }

    /*
     * Deactivate any previous active assignment before creating
     * the new assignment. This preserves one active administrator
     * responsibility record for each customer.
     */

    await prisma.$transaction(async (transaction) => {
      await transaction.customerAssignment.updateMany({
        where: {
          customerId,
          active: true,
        },
        data: {
          active: false,
        },
      });

      await transaction.customerAssignment.create({
        data: {
          customerId,
          adminId,
          active: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Customer assigned successfully.",
      data: {
        customerId,
        adminId,
        assignedBy: currentAdmin.id,
      },
    });
  } catch (error) {
    console.error(
      "CUSTOMER ASSIGNMENT API ERROR:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to assign customer.",
      },
      {
        status: 500,
      }
    );
  }
}