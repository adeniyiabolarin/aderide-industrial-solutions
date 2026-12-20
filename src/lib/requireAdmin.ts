import { redirect } from "next/navigation";
//NIYI: redirect() controls where the user is sent 
// based on the conditions in your application.

import { auth } from "@/auth";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

//The optional chaining protects your application 
// from attempting to access properties of null 
// or undefined values.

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