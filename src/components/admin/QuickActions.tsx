import Link from "next/link";

interface QuickAction {
  href: string;
  emoji: string;
  title: string;
  description: string;
}

const actions: QuickAction[] = [
  {
    href: "/admin/products",
    emoji: "📦",
    title: "Products",
    description: "Manage store products.",
  },
  {
    href: "/admin/orders",
    emoji: "🛒",
    title: "Orders",
    description: "View customer orders.",
  },
  {
    href: "/admin/users",
    emoji: "👥",
    title: "Manage Users",
    description: "Promote or demote administrators.",
  },
  {
    href: "/",
    emoji: "🏠",
    title: "Storefront",
    description: "Visit customer website.",
  },
];

export default function QuickActions() {
  return (
    <section className="mt-12">

      <h2 className="mb-6 text-3xl font-bold text-gray-800">
        Quick Actions
      </h2>

      <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">

        {actions.map((action) => (

          <Link
            key={action.href}
            href={action.href}
            className="
              group
              rounded-2xl
              border
              border-gray-200
              bg-white
              p-8
              shadow-lg
              transition-all
              duration-200
              hover:-translate-y-1
              hover:border-blue-500
              hover:shadow-xl
            "
          >

            <div className="text-6xl transition-transform duration-200 group-hover:scale-110">
              {action.emoji}
            </div>

            <h3 className="mt-6 text-2xl font-bold text-gray-800">
              {action.title}
            </h3>

            <p className="mt-3 text-gray-600">
              {action.description}
            </p>

          </Link>

        ))}

      </div>

    </section>
  );
}