interface DashboardStatCardProps {
  emoji: string;
  title: string;
  value: string | number;
  color: string;
}

export default function DashboardStatCard({
  emoji,
  title,
  value,
  color,
}: DashboardStatCardProps) {
  return (
    <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg sm:p-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-500 opacity-80" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-3xl ring-1 ring-slate-100 transition-transform duration-300 group-hover:scale-105">
          {emoji}
        </div>

        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700 ring-1 ring-inset ring-emerald-100">
          Live
        </span>
      </div>

      <h2 className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
        {title}
      </h2>

      <p
        className={`mt-2 min-w-0 whitespace-nowrap text-[clamp(1.75rem,2.6vw,2.5rem)] font-black leading-none tracking-tight ${color}`}
      >
        {value}
      </p>
    </div>
  );
}