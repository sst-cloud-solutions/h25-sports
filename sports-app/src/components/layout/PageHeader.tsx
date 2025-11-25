type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <div className="mb-6 space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight text-white">
        {title}
      </h1>
      {subtitle ? (
        <p className="text-sm text-zinc-400">{subtitle}</p>
      ) : null}
    </div>
  );
}
