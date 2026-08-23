interface SectionTitleProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export default function SectionTitle({
  title,
  subtitle,
  className = "",
}: SectionTitleProps) {
  return (
    <div className="mb-8">
      <h1 className={`text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl ${className}`}>
        {title}
      </h1>

      {subtitle && (
        <p className="mt-2 text-base text-slate-600 sm:text-lg">{subtitle}</p>
      )}
    </div>
  );
}