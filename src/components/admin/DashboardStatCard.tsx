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
    <div className="rounded-2xl bg-white p-6 shadow-lg">

      <p className="text-4xl">
        {emoji}
      </p>

      <h2 className="mt-4 text-lg font-semibold text-gray-500">
        {title}
      </h2>

      <p
        className={`mt-2 text-4xl font-extrabold ${color}`}
      >
        {value}
      </p>

    </div>
  );
}