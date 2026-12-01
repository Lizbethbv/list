import { ArchLine } from "@/components/ornaments";

export function EmptyState({
  title,
  description,
  icon,
  children,
}: {
  title: string;
  description: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="panel px-6 py-14 text-center sm:py-16">
      {icon ? (
        <div className="relative mx-auto flex h-32 w-24 items-center justify-center text-gold">
          <ArchLine className="absolute inset-0" />
          <span className="relative translate-y-2">{icon}</span>
        </div>
      ) : (
        <span className="gold-rule mx-auto" />
      )}
      <p className="mt-6 type-feature">{title}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
        {description}
      </p>
      {children && <div className="mt-7">{children}</div>}
    </div>
  );
}
