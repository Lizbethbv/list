// Quiet architectural details. Decorative only.

// Two nested arches in fine gold line. Size and place it with className.
export function ArchLine({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`block rounded-t-full border border-b-0 border-gold/70 p-1.5 pb-0 ${className}`}
    >
      <span className="block h-full w-full rounded-t-full border border-b-0 border-gold/35" />
    </span>
  );
}

// A short line with a stepped motif at its center.
export function SteppedDivider({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="132"
      height="20"
      viewBox="0 0 132 20"
      fill="none"
      stroke="currentColor"
      className={`block rounded-full text-gold ${className}`}
    >
      <path d="M10 10h38M84 10h38" />
      <path d="M54 10h4V6h4V2h8v4h4v4h4" />
      <path d="M54 10h4v4h4v4h8v-4h4v-4h4" />
      <rect x="64" y="8" width="4" height="4" fill="currentColor" stroke="none" />
    </svg>
  );
}
