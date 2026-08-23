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
    href: "/admin/contacts",
    emoji: "💬",
    title: "Contact Inbox",
    description: "View and respond to visitor messages.",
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
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
          Administration
        </p>

        <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          Quick Actions
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
          Access the most important store management tools from one place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex min-h-52 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl ring-1 ring-blue-100 transition-all duration-300 group-hover:scale-110 group-hover:bg-blue-100">
              {action.emoji}
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {action.title}
            </h3>

            <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
              {action.description}
            </p>

            <div className="mt-5 flex items-center gap-2 text-sm font-bold text-blue-700">
              Open
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}