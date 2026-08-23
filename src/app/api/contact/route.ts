import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const name =
      typeof data.name === "string"
        ? data.name.trim()
        : "";

    const email =
      typeof data.email === "string"
        ? data.email.trim().toLowerCase()
        : "";

    const subject =
      typeof data.subject === "string"
        ? data.subject.trim()
        : "";

    const whatsapp =
      typeof data.whatsapp === "string"
        ? data.whatsapp.trim()
        : "";

    const message =
      typeof data.message === "string"
        ? data.message.trim()
        : "";

    // Required fields
    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    // Full name validation
    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { error: "Please enter a valid full name." },
        { status: 400 }
      );
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email) || email.length > 254) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Subject validation
    if (subject.length < 2 || subject.length > 150) {
      return NextResponse.json(
        { error: "Please enter a valid subject." },
        { status: 400 }
      );
    }

    // Optional WhatsApp validation
    if (whatsapp && (whatsapp.length < 7 || whatsapp.length > 30)) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp number." },
        { status: 400 }
      );
    }

    // Message validation
    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        {
          error:
            "Your message must be between 10 and 5000 characters.",
        },
        { status: 400 }
      );
    }

    await prisma.contactmessage.create({
      data: {
        name,
        email,
        whatsapp: whatsapp || null,
        subject,
        message,
      },
    });

    return NextResponse.json(
      { message: "Message received successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("CONTACT API ERROR:", error);

    return NextResponse.json(
      { error: "Failed to process message." },
      { status: 500 }
    );
  }
}