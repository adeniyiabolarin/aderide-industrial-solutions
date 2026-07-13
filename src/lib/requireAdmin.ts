import { redirect } from "next/navigation";

import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/");
  }

  return {
    id: Number(session.user.id),
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  };
}