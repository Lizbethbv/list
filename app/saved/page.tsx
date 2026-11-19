"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import type { Listing as ListingRow } from "@/lib/listings";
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
    <main className="min-h-screen bg-[#faf7f0] px-6 py-16 text-[#24231f]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="text-sm font-medium text-[#80652f] hover:underline"
        >
          ← Back to discover
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              LIZT
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              Saved Events
            </h1>

            <p className="mt-3 text-[#706e67]">
              Your favorite events and local experiences, all in one place.
            </p>
          </div>

          {!loading && listings.length > 0 && (
            <button
              onClick={clearAllSaved}
              className="rounded-full border border-[#e8e1d5] px-5 py-2.5 text-sm text-[#80652f] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
            >
              Clear all saved
            </button>
          )}
        </div>

        {loading ? (
          <p className="mt-12 text-[#706e67]">
            Loading your saved events...
          </p>
        ) : error ? (
          <div className="mt-12 rounded-2xl border border-red-200 bg-white p-8">
            <p className="font-medium text-red-700">
              Could not load your saved events.
            </p>
            <p className="mt-2 text-sm text-[#706e67]">{error}</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#e8e1d5] bg-white p-10 text-center">
            <p className="text-xl font-semibold">
              Nothing saved just yet
            </p>
            <p className="mt-2 text-sm text-[#706e67]">
              Explore LIZT and save events you want to remember.
            </p>
            <Link
              href="/"
              className="mt-6 inline-block rounded-full bg-[#24231f] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#D4AF37]"
            >
              Discover events
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <article
                key={listing.id}
                className="group overflow-hidden rounded-[1.25rem] border border-[#e8e1d5] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37] hover:shadow-[0_16px_40px_rgba(36,31,24,0.10)]"
              >
                <Link
                  href={`/events/${listing.id}`}
                  className="block"
                >
                  {listing.image_url ? (
                    <div className="h-56 overflow-hidden bg-[#eee8dc]">
                      <img
                        src={listing.image_url}
                        alt={listing.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-56 items-center justify-center bg-[#eee8dc] text-sm text-[#80652f]">
                      LIZT
                    </div>
                  )}

                  <div className="p-5 pb-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#80652f]">
                      {listing.listing_type === "deal"
                        ? "Local deal"
                        : listing.category || "Event"}
                    </p>

                    <h2 className="mt-2 text-xl font-semibold">
                      {listing.title}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#706e67]">
                      {listing.description ||
                        "Discover more details about this listing."}
                    </p>

                    <p className="mt-4 text-sm text-[#706e67]">
                      {listing.city || "Location details coming soon"}
                    </p>

                    <p className="mt-4 text-sm font-medium text-[#80652f]">
                      View details →
                    </p>
                  </div>
                </Link>

                <div className="px-5 pb-5 pt-3">
                  <button
                    onClick={() => removeSavedId(listing.id)}
                    className="text-xs font-medium text-neutral-400 transition hover:text-red-600"
                  >
                    Remove from saved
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
