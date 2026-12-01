"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeartIcon } from "@/components/icons";
import { PlanButton } from "@/components/listing-actions";
import { CARD_GRID, CardSkeletons } from "@/components/listing-card";
import { ListingImage } from "@/components/listing-image";
import { PageHeader } from "@/components/page-header";
import { supabase } from "@/lib/supabase";
import { formatWhen, useNow, type Listing as ListingRow } from "@/lib/listings";
import {
  clearSavedIds,
  hasExpired,
  readSavedIds,
  removeSavedId,
  useSavedIds,
  writeSavedIds,
} from "@/lib/saved";

type Listing = Pick<
  ListingRow,
  | "id"
  | "title"
  | "description"
  | "image_url"
  | "category"
  | "listing_type"
  | "start_at"
  | "end_at"
  | "city"
>;

export default function SavedPage() {
  const { savedIds, ready } = useSavedIds();
  const now = useNow();

  // Listings we've already looked up, by ID. `null` means we asked and the
  // listing is gone (expired or no longer approved).
  const [byId, setById] = useState<Record<string, Listing | null>>({});
  const [error, setError] = useState("");

  const missingIds = savedIds.filter((id) => !(id in byId));
  const missingKey = missingIds.join(",");

  // Fetch any saved IDs we haven't looked up yet. This also picks up
  // listings saved in another tab while this page is open.
  useEffect(() => {
    if (!missingKey) return;

    const ids = missingKey.split(",");
    let cancelled = false;

    async function loadSavedListings() {
      const { data, error } = await supabase
        .from("listings")
        .select(
          "id, title, description, image_url, category, listing_type, start_at, end_at, city"
        )
        .in("id", ids)
        .eq("status", "approved");

      if (cancelled) return;

      if (error) {
        console.error("Could not load saved events:", error);
        setError(error.message);
        return;
      }

      const found = new Map(
        ((data ?? []) as Listing[]).map((listing) => [listing.id, listing])
      );
      const results: Record<string, Listing | null> = {};
      const gone = new Set<string>();

      for (const id of ids) {
        const listing = found.get(id);
        if (listing && !hasExpired(listing)) {
          results[id] = listing;
        } else {
          results[id] = null;
          gone.add(id);
        }
      }

      setError("");
      setById((previous) => ({ ...previous, ...results }));

      // Forget saved IDs for listings that have ended or been taken down.
      if (gone.size > 0) {
        writeSavedIds(readSavedIds().filter((id) => !gone.has(id)));
      }
    }

    loadSavedListings();

    return () => {
      cancelled = true;
    };
  }, [missingKey]);

  // Shown in the order they were saved.
  const listings = savedIds
    .map((id) => byId[id])
    .filter((listing): listing is Listing => Boolean(listing));

  const loading = !ready || (missingIds.length > 0 && !error);

  function clearAllSaved() {
    const confirmed = window.confirm(
      "Are you sure you want to remove all saved events and deals?"
    );

    if (confirmed) clearSavedIds();
  }

  return (
    <main className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-16">
      <PageHeader
        title="Saved"
        description="Your favorite events and local finds, all in one place."
      >
        {!loading && listings.length > 0 && (
          <button
            type="button"
            onClick={clearAllSaved}
            className="text-sm text-muted underline decoration-sand underline-offset-4 transition-colors hover:text-red-800"
          >
            Clear all saved
          </button>
        )}
      </PageHeader>

      <div className="mt-10">
        {loading ? (
          <div className={CARD_GRID}>
            <CardSkeletons />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-2xl border border-sand bg-paper p-6"
          >
            <p className="text-red-800">Could not load your saved events.</p>
            <p className="mt-2 text-sm text-muted">{error}</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="rounded-3xl border border-sand bg-paper px-6 py-16 text-center">
            <HeartIcon className="mx-auto h-8 w-8 text-gold" />
            <p className="mt-4 font-display text-2xl">Nothing saved just yet</p>
            <p className="mt-2 text-sm text-muted">
              Tap the heart on anything you want to remember.
            </p>
            <Link href="/" className="btn-primary mt-7">
              Discover events
            </Link>
          </div>
        ) : (
          <div className={`${CARD_GRID} lg:pb-12`}>
            {listings.map((listing) => (
              <article key={listing.id} className="group">
                <Link href={`/events/${listing.id}`} className="block">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream shadow-card transition-shadow duration-300 group-hover:shadow-lift sm:rounded-3xl">
                    <ListingImage
                      src={listing.image_url}
                      title={listing.title}
                      category={listing.category}
                      sizes="(min-width: 1024px) 720px, 95vw"
                      className="transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-4 text-xs text-gold-deep">
                    {listing.listing_type === "deal"
                      ? "Local deal"
                      : listing.category || "Event"}
                  </p>
                  <h2 className="mt-1 line-clamp-3 font-display text-lg leading-snug sm:text-xl">
                    {listing.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-charcoal">
                    {formatWhen(listing, now)}
                  </p>
                  <p className="text-sm text-muted">
                    {listing.city || "Location details coming soon"}
                  </p>
                </Link>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 [&_.btn-secondary]:px-4 [&_.btn-secondary]:py-2">
                  <PlanButton id={listing.id} />
                  <button
                    type="button"
                    onClick={() => removeSavedId(listing.id)}
                    className="text-sm text-muted transition-colors hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
