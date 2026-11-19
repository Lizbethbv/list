"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSavedIds, useSavedIdsCleanup } from "@/lib/saved";

const linkClass =
  "flex items-center gap-2 text-sm font-medium transition-colors hover:text-[#D4AF37]";

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function SavedCount() {
  const { savedIds, ready } = useSavedIds();
  const count = ready ? savedIds.length : 0;

  return (
    <>
      <span aria-hidden="true">{count > 0 ? "♥" : "♡"}</span>
      <span>Saved</span>
      {count > 0 && (
        <span className="rounded-full bg-[#24231f] px-2 py-0.5 text-[11px] font-semibold text-white">
          {count}
        </span>
      )}
    </>
  );
}

function Links({ pathname }: { pathname: string | null }) {
  const links = [
    { href: "/", label: <>Discover</> },
    { href: "/calendar", label: <>Calendar</> },
    { href: "/saved", label: <SavedCount /> },
  ];

  return (
    <div className="flex items-center gap-5 sm:gap-8">
      {links.map(({ href, label }) => {
        const active = isActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`${linkClass} ${
              active ? "text-[#24231f]" : "text-[#706e67]"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function LinksWithActiveState() {
  return <Links pathname={usePathname()} />;
}

// The active-page highlight needs the URL, which isn't known while
// prerendering dynamic routes, so it streams in behind a Suspense boundary.
export function NavLinks() {
  // Drop saved listings that were deleted in Supabase, so the count is right.
  useSavedIdsCleanup();

  return (
    <Suspense fallback={<Links pathname={null} />}>
      <LinksWithActiveState />
    </Suspense>
  );
}
