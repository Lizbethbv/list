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
        <span className="gold-rule mb-6" />
        <h1 className="type-page">
          {title}
        </h1>
        <p className="mt-3 text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}
