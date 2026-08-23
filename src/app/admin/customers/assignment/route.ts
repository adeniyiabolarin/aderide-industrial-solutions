import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

export async function POST(request: Request) {
  try {
    const currentAdmin = await requireAdmin();

    const body = await request.json();

    const customerId = Number(body.customerId);
    const adminId = Number(body.adminId);

    /*
     * Validate customer ID.
     */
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

    /*
     * Validate administrator ID.
     */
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
     * Only an authenticated administrator can create
     * customer assignments.
     */
    if (currentAdmin.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator access is required.",
        },
        {
          status: 403,
        }
      );
    }

    /*
     * Verify that the selected customer exists and
     * is a registered USER.
     */
    const customer = await prisma.user.findUnique({
      where: {
        id: customerId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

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
          message:
            "Only registered users can be assigned as customers.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Verify that the selected administrator exists
     * and currently has ADMIN privileges.
     */
    const admin = await prisma.user.findUnique({
      where: {
        id: adminId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!admin) {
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

    if (admin.role !== "ADMIN") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Customer can only be assigned to an administrator.",
        },
        {
          status: 400,
        }
      );
    }

    /*
     * Prevent duplicate active assignments.
     */
    const existingAssignment =
      await prisma.customerAssignment.findFirst({
        where: {
          customerId,
          adminId,
          active: true,
        },
        select: {
          id: true,
        },
      });

    if (existingAssignment) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This customer is already assigned to this administrator.",
        },
        {
          status: 409,
        }
      );
    }

    /*
     * Deactivate any existing active assignment for this
     * customer before creating the new assignment.
     *
     * This preserves a single active administrator responsible
     * for each customer while retaining previous assignment
     * records for historical purposes.
     */
    await prisma.customerAssignment.updateMany({
      where: {
        customerId,
        active: true,
      },
      data: {
        active: false,
      },
    });

    /*
     * Create the new active assignment.
     */
    const assignment =
      await prisma.customerAssignment.create({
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
          updatedAt: true,
        },
      });

    return NextResponse.json(
      {
        success: true,
        message:
          "Customer assigned successfully.",
        assignment,
      },
      {
        status: 201,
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