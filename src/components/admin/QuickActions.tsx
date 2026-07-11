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
    href: "/",
    emoji: "🏠",
    title: "Storefront",
    description: "Visit customer website.",
  },
];

export default function QuickActions() {
  return (
    <div className="mt-12 grid gap-8 md:grid-cols-3">

      {actions.map((action) => (

        <Link
          key={action.href}
          href={action.href}
          className="rounded-2xl bg-white p-8 shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
        >

          <div className="text-6xl">
            {action.emoji}
          </div>

          <h2 className="mt-6 text-3xl font-bold">
            {action.title}
          </h2>

          <p className="mt-3 text-gray-600">
            {action.description}
          </p>

        </Link>

      ))}

    </div>
  );
}