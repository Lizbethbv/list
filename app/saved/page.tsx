"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { FilterChip } from "@/components/filter-chip";
import { HeartIcon } from "@/components/icons";
import { PlanButton } from "@/components/listing-actions";
import {
  CARD_GRID,
  CardSkeletons,
  MOSAIC_GRID,
  mosaicTiles,
} from "@/components/listing-card";
import {
  ListingLinkCard,
  type LinkCardListing,
} from "@/components/listing-link-card";
import { PageHeader } from "@/components/page-header";
import { supabase } from "@/lib/supabase";
import { addDays, startOfDay, startsDuring } from "@/lib/discover";
import { isMultiDay, useNow } from "@/lib/listings";
import {
  clearSavedIds,
  hasExpired,
  readSavedIds,
  removeSavedId,
  useSavedIds,
  writeSavedIds,
} from "@/lib/saved";

type Listing = LinkCardListing;

const SOON_DAYS = 7;

const FILTERS = ["All", "Happening soon", "Still running"] as const;
type Filter = (typeof FILTERS)[number];

function matchesFilter(listing: Listing, filter: Filter, now: Date) {
  const today = startOfDay(now);

  if (filter === "Happening soon") {
    return startsDuring(listing, today, addDays(today, SOON_DAYS));
  }
  if (filter === "Still running") {
    return (
      isMultiDay(listing) &&
      listing.start_at !== null &&
      new Date(listing.start_at) < today
    );
  }
  return true;
}

export default function SavedPage() {
  const { savedIds, ready } = useSavedIds();
  const now = useNow();

  // Listings we've already looked up, by ID. `null` means we asked and the
  // listing is gone (expired or no longer approved).
  const [byId, setById] = useState<Record<string, Listing | null>>({});
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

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
          "id, title, image_url, category, listing_type, start_at, end_at, address, city"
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

  // Only offer filters that would show something.
  const filters = FILTERS.filter(
    (item) =>
      item === "All" ||
      (now && listings.some((listing) => matchesFilter(listing, item, now)))
  );
  const activeFilter = filters.includes(filter) ? filter : "All";
  const shown = now
    ? listings.filter((listing) => matchesFilter(listing, activeFilter, now))
    : listings;
  const tiles = mosaicTiles(shown.length);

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
            className="min-h-10 text-sm text-muted link-gold"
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
            className="panel p-6"
          >
            <p className="text-red-800">Could not load your saved events.</p>
            <p className="mt-2 text-sm text-muted">{error}</p>
          </div>
        ) : listings.length === 0 ? (
          <EmptyState
            icon={<HeartIcon className="h-7 w-7" />}
            title="Nothing saved just yet"
            description="Tap the heart on anything you want to remember."
          >
            <Link href="/" className="btn-primary">
              Discover events
            </Link>
          </EmptyState>
        ) : (
          <>
            {filters.length > 1 && (
              <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:px-0">
                {filters.map((item) => (
                  <FilterChip
                    key={item}
                    active={activeFilter === item}
                    onClick={() => setFilter(item)}
                  >
                    {item}
                  </FilterChip>
                ))}
              </div>
            )}

            <div className={MOSAIC_GRID}>
              {shown.map((listing, index) => (
                <div
                  key={listing.id}
                  className={`min-w-0 ${tiles[index].span}`}
                >
                  <ListingLinkCard
                    listing={listing}
                    now={now}
                    shape={tiles[index].shape}
                  >
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 [&_.btn-secondary]:px-4 [&_.btn-secondary]:py-2">
                      <PlanButton id={listing.id} />
                      <button
                        type="button"
                        onClick={() => removeSavedId(listing.id)}
                        aria-label={`Remove ${listing.title} from saved`}
                        className="min-h-10 text-sm text-muted transition-colors hover:text-ink"
                      >
                        Remove
                      </button>
                    </div>
                  </ListingLinkCard>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
