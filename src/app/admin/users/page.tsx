import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/requireAdmin";

import SectionTitle from "@/components/ui/SectionTitle";
import UserTable from "@/components/admin/UserTable";

export default async function AdminUsersPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">

      <SectionTitle
        title="Manage Users"
        subtitle="Promote or demote users from the administration panel."
      />

      <UserTable users={users} />

    </main>
  );
}