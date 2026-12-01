export function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-10 whitespace-nowrap rounded-full border px-4 text-sm transition-colors ${
        active
          ? "border-ink bg-ink text-ivory"
          : "border-sand bg-ivory text-charcoal hover:border-gold"
      }`}
    >
      {children}
    </button>
  );
}
