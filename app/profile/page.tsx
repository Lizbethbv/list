"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArchPhoto } from "@/components/category-arches";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { ListingImage } from "@/components/listing-image";
import { PageHeader } from "@/components/page-header";
import { CATEGORIES } from "@/lib/categories";
import { listingCategories, type Listing } from "@/lib/listings";
import { usePlan } from "@/lib/plan";
import { setProfileName, toggleInterest, useProfile } from "@/lib/profile";
import { hasExpired, useSavedIds } from "@/lib/saved";
import { supabase } from "@/lib/supabase";
import { useListingsById } from "@/lib/use-listings-by-id";

type CoverListing = Pick<
  Listing,
  | "id"
  | "image_url"
  | "category"
  | "categories"
  | "listing_type"
  | "start_at"
  | "end_at"
>;

const PREVIEW = 4;

// A photo for each category that has something live right now.
function useCategoryPhotos() {
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    async function loadPhotos() {
      const { data } = await supabase
        .from("listings")
        .select(
          "id, image_url, category, categories, listing_type, start_at, end_at"
        )
        .eq("status", "approved")
        .not("image_url", "is", null);

      const found: Record<string, string> = {};
      const used = new Set<string>();

      for (const listing of (data ?? []) as CoverListing[]) {
        if (!listing.image_url || hasExpired(listing)) continue;

        for (const category of listingCategories(listing)) {
          // Prefer a photo no other category is using.
          if (!found[category] && !used.has(listing.image_url)) {
            found[category] = listing.image_url;
            used.add(listing.image_url);
          }
        }
      }

      setPhotos(found);
    }

    loadPhotos();
  }, []);

  return photos;
}

export default function ProfilePage() {
  const { profile, ready } = useProfile();
  const { savedIds } = useSavedIds();
  const { items } = usePlan();
  const photos = useCategoryPhotos();
  const name = profile.name.trim();

  const collections = [
    { href: "/saved", label: "Saved", ids: savedIds },
    {
      href: "/plan",
      label: "In your plan",
      ids: items.map((item) => item.id),
    },
  ];

  // Latest picks first.
  const previews = collections.map(({ ids }) =>
    [...ids].reverse().slice(0, PREVIEW)
  );
  const { byId } = useListingsById([...new Set(previews.flat())]);

  return (
    <main className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-16">
      <PageHeader
        title={name ? `Hello, ${name}` : "Profile"}
        description="Tell LIZT what you love and Discover follows along."
      />

      <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div className="min-w-0 space-y-12">
          <section>
            <label htmlFor="profile-name" className="type-feature">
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
            <h2 className="type-feature">Your interests</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Pick a few to add a “For you” tab on Discover.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-6 xl:grid-cols-6">
              {CATEGORIES.map((category) => {
                const selected = profile.interests.includes(category);

                return (
                  <button
                    key={category}
                    type="button"
                    disabled={!ready}
                    onClick={() => toggleInterest(category)}
                    aria-pressed={selected}
                    aria-label={category}
                    className="group relative block min-w-0 self-start text-center"
                  >
                    <ArchPhoto
                      src={photos[category] ?? null}
                      fallback={category[0]}
                      selected={selected}
                    />
                    {selected && (
                      <span className="absolute inset-x-0 top-5 mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-ink text-gold-light shadow-sm">
                        <CheckIcon className="h-4 w-4" />
                      </span>
                    )}
                    <span
                      className={`mt-3 block text-sm leading-snug ${
                        selected ? "font-medium text-ink" : "text-charcoal"
                      }`}
                    >
                      {category}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside>
          <div className="space-y-4">
            {collections.map(({ href, label, ids }, index) => {
              const picks = previews[index].flatMap((id) => {
                const listing = byId[id];
                return listing ? [listing] : [];
              });

              return (
                <Link
                  key={href}
                  href={href}
                  className="group block panel p-6 shadow-card transition hover:border-gold hover:shadow-lift"
                >
                  <span className="flex items-center justify-between">
                    <span>
                      <span className="block font-display text-4xl tabular-nums">
                        {ids.length}
                      </span>
                      <span className="mt-1 block text-sm text-muted">
                        {label}
                      </span>
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-1" />
                  </span>

                  {picks.length > 0 && (
                    <span className="mt-5 grid grid-cols-4 gap-2">
                      {picks.map((listing) => (
                        <span
                          key={listing.id}
                          className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-cream"
                        >
                          <ListingImage
                            src={listing.image_url}
                            title=""
                            category="LIZT"
                            sizes="160px"
                          />
                        </span>
                      ))}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted">
            Your profile, plan, and saves are kept in this browser only.
          </p>
        </aside>
      </div>
    </main>
  );
}
