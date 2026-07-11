import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { uploadToCloudinary } from "@/lib/uploadToCloudinary";

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const formData = await request.formData();

    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        { message: "No image uploaded." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files are allowed." },
        { status: 400 }
      );
    }

    const result = await uploadToCloudinary(file);
    const r = result as { secure_url?: string; public_id?: string };

    return NextResponse.json({
      imageUrl: r.secure_url,
      publicId: r.public_id,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        message: "Image upload failed.",
      },
      {
        status: 500,
      }
    );
  }
}