"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { CollectionPicker } from "@/components/collection-picker";
import { CollectionShelf } from "@/components/collection-shelf";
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
import {
  deleteCollection,
  MAX_NAME,
  renameCollection,
  toggleInCollection,
  useCollections,
  type Collection,
} from "@/lib/collections";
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

  const { collections } = useCollections();
  const [collectionId, setCollectionId] = useState<string | null>(null);
  // The listing being sorted, "new" to name a collection, or closed.
  const [picking, setPicking] = useState<Listing | "new" | null>(null);

  // Next keeps this page alive when you navigate away, so close the pop-up.
  useLayoutEffect(() => {
    return () => setPicking(null);
  }, []);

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

  const collection =
    collections.find((item) => item.id === collectionId) ?? null;
  const inView = collection
    ? listings.filter((listing) => collection.listingIds.includes(listing.id))
    : listings;

  const shelf = collections.map(({ id, name, listingIds }) => {
    const members = listings.filter((item) => listingIds.includes(item.id));
    return {
      id,
      name,
      count: members.length,
      covers: members.map((item) => item.image_url),
    };
  });

  // Only offer filters that would show something.
  const filters = FILTERS.filter(
    (item) =>
      item === "All" ||
      (now && inView.some((listing) => matchesFilter(listing, item, now)))
  );
  const activeFilter = filters.includes(filter) ? filter : "All";
  const shown = now
    ? inView.filter((listing) => matchesFilter(listing, activeFilter, now))
    : inView;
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
        ) : listings.length === 0 && collections.length === 0 ? (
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
            <CollectionShelf
              collections={shelf}
              activeId={collection?.id ?? null}
              onChoose={setCollectionId}
              onNew={() => setPicking("new")}
            />

            {collection && (
              <CollectionHeader
                key={collection.id}
                collection={collection}
                onClose={() => setCollectionId(null)}
              />
            )}

            {shown.length === 0 && (
              <EmptyState
                icon={<HeartIcon className="h-7 w-7" />}
                title={
                  listings.length === 0
                    ? "Nothing saved just yet"
                    : "This collection is open"
                }
                description={
                  listings.length === 0
                    ? "Tap the heart on anything you want to remember."
                    : "Choose “Collect” on anything you saved to add it here."
                }
              >
                {listings.length === 0 ? (
                  <Link href="/" className="btn-primary">
                    Discover events
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCollectionId(null)}
                    className="btn-secondary"
                  >
                    See all saved
                  </button>
                )}
              </EmptyState>
            )}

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
                        onClick={() => setPicking(listing)}
                        aria-label={`Add ${listing.title} to a collection`}
                        className="min-h-10 text-sm text-charcoal link-gold"
                      >
                        Collect
                      </button>
                      {collection ? (
                        <button
                          type="button"
                          onClick={() =>
                            toggleInCollection(collection.id, listing.id)
                          }
                          aria-label={`Take ${listing.title} out of ${collection.name}`}
                          className="min-h-10 text-sm text-muted transition-colors hover:text-ink"
                        >
                          Take out
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => removeSavedId(listing.id)}
                          aria-label={`Remove ${listing.title} from saved`}
                          className="min-h-10 text-sm text-muted transition-colors hover:text-ink"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </ListingLinkCard>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {picking && (
        <CollectionPicker
          listing={picking === "new" ? null : picking}
          onClose={() => setPicking(null)}
          onCreated={picking === "new" ? setCollectionId : undefined}
        />
      )}
    </main>
  );
}

// The open collection's name, with rename and delete.
function CollectionHeader({
  collection,
  onClose,
}: {
  collection: Collection;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [taken, setTaken] = useState(false);

  function remove() {
    const confirmed = window.confirm(
      `Delete “${collection.name}”? Everything in it stays saved.`
    );

    if (confirmed) {
      deleteCollection(collection.id);
      onClose();
    }
  }

  if (draft !== null) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (renameCollection(collection.id, draft)) {
            setDraft(null);
            setTaken(false);
          } else {
            setTaken(draft.trim() !== "");
          }
        }}
        className="mb-8"
      >
        <label htmlFor="collection-rename" className="text-sm text-muted">
          Collection name
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <input
            id="collection-rename"
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setTaken(false);
            }}
            maxLength={MAX_NAME}
            autoComplete="off"
            className="w-full max-w-sm rounded-xl border border-sand bg-paper px-4 py-2.5 text-base outline-none transition-colors focus:border-gold"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="btn-primary disabled:opacity-40"
          >
            Save name
          </button>
          <button
            type="button"
            onClick={() => {
              setDraft(null);
              setTaken(false);
            }}
            className="min-h-10 text-sm text-muted link-gold"
          >
            Cancel
          </button>
        </div>
        {taken && (
          <p role="alert" className="mt-2 text-sm text-red-800">
            You already have a collection with that name.
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h2 className="min-w-0 type-section [overflow-wrap:anywhere]">
        {collection.name}
      </h2>
      <div className="flex gap-5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-10 text-sm text-charcoal link-gold"
        >
          See all saved
        </button>
        <button
          type="button"
          onClick={() => setDraft(collection.name)}
          className="min-h-10 text-sm text-muted link-gold"
        >
          Rename
        </button>
        <button
          type="button"
          onClick={remove}
          className="min-h-10 text-sm text-muted link-gold"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
