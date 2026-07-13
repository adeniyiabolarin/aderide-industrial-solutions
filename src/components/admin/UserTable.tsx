"use client";

import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

import UserRoleButton from "./UserRoleButton";

export interface UserTableItem {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface UserTableProps {
  users: UserTableItem[];
}

export default function UserTable({
  users,
}: UserTableProps) {
  return (
    <Card>

      <div className="overflow-x-auto">

        <table className="min-w-full">

          <thead>

            <tr className="border-b">

              <th className="px-4 py-4 text-left font-bold">
                Name
              </th>

              <th className="px-4 py-4 text-left font-bold">
                Email
              </th>

              <th className="px-4 py-4 text-left font-bold">
                Role
              </th>

              <th className="px-4 py-4 text-center font-bold">
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {users.length === 0 ? (

              <tr>

                <td
                  colSpan={4}
                  className="py-8 text-center text-gray-500"
                >
                  No users found.
                </td>

              </tr>

            ) : (

              users.map((user) => (

                <tr
                  key={user.id}
                  className="border-b hover:bg-gray-50"
                >

                  <td className="px-4 py-4 font-medium">
                    {user.name}
                  </td>

                  <td className="px-4 py-4">
                    {user.email}
                  </td>

                  <td className="px-4 py-4">

                    <Badge
                      variant={
                        user.role === "ADMIN"
                          ? "success"
                          : "gray"
                      }
                    >
                      {user.role}
                    </Badge>

                  </td>

                  <td className="px-4 py-4 text-center">

                    <UserRoleButton
                      userId={user.id}
                      currentRole={user.role}
                    />

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

    </Card>
  );
}