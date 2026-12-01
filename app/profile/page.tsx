"use client";

import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { CATEGORIES } from "@/lib/categories";
import { usePlan } from "@/lib/plan";
import { setProfileName, toggleInterest, useProfile } from "@/lib/profile";
import { useSavedIds } from "@/lib/saved";

export default function ProfilePage() {
  const { profile, ready } = useProfile();
  const { savedIds } = useSavedIds();
  const { items } = usePlan();
  const name = profile.name.trim();

  const collections = [
    { href: "/saved", label: "Saved", count: savedIds.length },
    { href: "/plan", label: "In your plan", count: items.length },
  ];

  return (
    <main className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-16">
      <PageHeader
        title={name ? `Hello, ${name}` : "Profile"}
        description="Tell LIZT what you love and Discover follows along."
      />

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_300px] md:gap-16">
        <div className="min-w-0 space-y-12">
          <section>
            <label htmlFor="profile-name" className="font-display text-2xl">
              Your name
            </label>
            <input
              id="profile-name"
              value={profile.name}
              disabled={!ready}
              onChange={(event) => setProfileName(event.target.value)}
              maxLength={40}
              autoComplete="given-name"
              className="mt-4 block w-full max-w-sm rounded-xl border border-sand bg-paper px-4 py-3 text-base outline-none transition-colors focus:border-gold"
            />
          </section>

          <section>
            <h2 className="font-display text-2xl">Your interests</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Pick a few to add a “For you” tab on Discover.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              {CATEGORIES.map((category) => {
                const selected = profile.interests.includes(category);

                return (
                  <button
                    key={category}
                    type="button"
                    disabled={!ready}
                    onClick={() => toggleInterest(category)}
                    aria-pressed={selected}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition-colors ${
                      selected
                        ? "border-ink bg-ink text-ivory"
                        : "border-sand bg-paper text-charcoal hover:border-gold"
                    }`}
                  >
                    {selected && (
                      <CheckIcon className="h-4 w-4 text-gold-light" />
                    )}
                    {category}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside>
          <div className="divide-y divide-sand overflow-hidden rounded-3xl border border-sand bg-paper shadow-card">
            {collections.map(({ href, label, count }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center justify-between p-6 transition-colors -outline-offset-2 hover:bg-ivory"
              >
                <span>
                  <span className="block font-display text-4xl tabular-nums">
                    {count}
                  </span>
                  <span className="mt-1 block text-sm text-muted">{label}</span>
                </span>
                <ArrowRightIcon className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Your profile, plan, and saves are kept in this browser only.
          </p>
        </aside>
      </div>
    </main>
  );
}
