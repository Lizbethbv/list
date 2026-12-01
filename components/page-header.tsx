export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <span className="bg-metallic mb-6 block h-0.5 w-10 rounded-full" />
        <h1 className="font-display text-4xl tracking-tight sm:text-6xl">
          {title}
        </h1>
        <p className="mt-3 text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
