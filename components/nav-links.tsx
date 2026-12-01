"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarIcon,
  CompassIcon,
  HeartIcon,
  PlanIcon,
  UserIcon,
} from "@/components/icons";
import { useSavedIds, useSavedIdsCleanup } from "@/lib/saved";

const DESTINATIONS = [
  { href: "/", label: "Discover", Icon: CompassIcon },
  { href: "/calendar", label: "Calendar", Icon: CalendarIcon },
  { href: "/plan", label: "Plan", Icon: PlanIcon },
  { href: "/saved", label: "Saved", Icon: HeartIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  // Event pages belong to Discover.
  if (href === "/") return pathname === "/" || pathname.startsWith("/events");
  return pathname.startsWith(href);
}

function DesktopLinks({ pathname }: { pathname: string | null }) {
  const { savedIds } = useSavedIds();

  return (
    <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
      {DESTINATIONS.map(({ href, label }) => {
        const active = isActive(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`group relative py-1.5 text-sm transition-colors hover:text-ink ${
              active ? "text-ink" : "text-muted"
            }`}
          >
            {label}
            {href === "/saved" && savedIds.length > 0 && (
              <span className="ml-1.5 text-xs tabular-nums text-gold-deep">
                {savedIds.length}
              </span>
            )}
            <span
              className={`bg-metallic absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full transition-transform duration-300 ${
                active ? "" : "scale-x-0 group-hover:scale-x-100"
              }`}
            />
          </Link>
        );
      })}
    </nav>
  );
}

function MobileTabs({ pathname }: { pathname: string | null }) {
  const { savedIds } = useSavedIds();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {DESTINATIONS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);

          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-1 pb-2 pt-2.5 text-[11px] transition-colors ${
                active ? "text-ink" : "text-muted"
              }`}
            >
              {active && (
                <span className="bg-metallic absolute top-0 h-0.5 w-8 rounded-full" />
              )}
              <span className="relative">
                <Icon
                  className={`h-[22px] w-[22px] ${active ? "text-gold-deep" : ""}`}
                />
                {href === "/saved" && savedIds.length > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 min-w-4 rounded-full bg-ink px-1 text-center text-[10px] leading-4 tabular-nums text-ivory">
                    {savedIds.length}
                  </span>
                )}
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function FooterLinks() {
  return (
    <nav
      aria-label="Footer"
      className="mt-6 flex flex-wrap justify-center gap-x-7 gap-y-1"
    >
      {DESTINATIONS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="py-2 text-sm text-muted transition-colors hover:text-ink"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}

function DesktopWithPath() {
  return <DesktopLinks pathname={usePathname()} />;
}

function MobileWithPath() {
  return <MobileTabs pathname={usePathname()} />;
}

// The active-page highlight needs the URL, which isn't known while
// prerendering dynamic routes, so it streams in behind Suspense.
export function NavLinks() {
  // Drop saved listings that were deleted in Supabase, so the count is right.
  useSavedIdsCleanup();

  return (
    <Suspense fallback={<DesktopLinks pathname={null} />}>
      <DesktopWithPath />
    </Suspense>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={<MobileTabs pathname={null} />}>
      <MobileWithPath />
    </Suspense>
  );
}
