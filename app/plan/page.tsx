"use client";

import { useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { PlanIcon } from "@/components/icons";
import { PlanButton } from "@/components/listing-actions";
import { ListingImage } from "@/components/listing-image";
import { PageHeader } from "@/components/page-header";
import {
  formatLocation,
  formatVenue,
  formatWhen,
  isMultiDay,
  useNow,
  type Listing,
} from "@/lib/listings";
import { removeFromPlan, setPlanNote, usePlan } from "@/lib/plan";
import { hasExpired, useSavedIds } from "@/lib/saved";
import { useListingsById } from "@/lib/use-listings-by-id";

const STEPS = [
  { title: "Discover", text: "Find something that feels like you." },
  { title: "Add", text: "Choose “Add to plan” on any listing." },
  { title: "Share", text: "Copy your plan and send it along." },
];

type Stop = { listing: Listing; note: string };

function startTime(listing: Listing) {
  return listing.start_at ? new Date(listing.start_at).getTime() : Infinity;
}

function dayLabel(listing: Listing) {
  if (!listing.start_at) return "Any day";
  if (isMultiDay(listing)) return "Flexible dates";

  return new Date(listing.start_at).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

// Stops grouped by day, in date order.
function groupByDay(stops: Stop[]) {
  const days = new Map<string, Stop[]>();
  const ordered = [...stops].sort(
    (a, b) => startTime(a.listing) - startTime(b.listing)
  );

  for (const stop of ordered) {
    const label = dayLabel(stop.listing);
    days.set(label, [...(days.get(label) ?? []), stop]);
  }

  return [...days];
}

export default function PlanPage() {
  const { items, ready } = usePlan();
  const { savedIds } = useSavedIds();
  const now = useNow();
  const [copyStatus, setCopyStatus] = useState("");

  const ids = [...new Set([...items.map((item) => item.id), ...savedIds])];
  const { byId, loading, error } = useListingsById(ids);

  const stops = items.flatMap(({ id, note }) => {
    const listing = byId[id];
    return listing ? [{ listing, note }] : [];
  });
  const unavailable = items.filter((item) => byId[item.id] === null);
  const suggestions = savedIds.flatMap((id) => {
    const listing = byId[id];
    const planned = items.some((item) => item.id === id);
    return listing && !planned ? [listing] : [];
  });
  const days = groupByDay(stops);

  async function copyPlan() {
    const text = days
      .map(([day, dayStops]) =>
        [
          day,
          ...dayStops.map(({ listing, note }) =>
            [
              `- ${listing.title}`,
              `  ${formatWhen(listing, now)}`,
              `  ${formatLocation(listing)}`,
              note.trim() && `  Note: ${note.trim()}`,
            ]
              .filter(Boolean)
              .join("\n")
          ),
        ].join("\n")
      )
      .join("\n\n");

    try {
      await navigator.clipboard.writeText(`My LIZT plan\n\n${text}`);
      setCopyStatus("Plan copied");
    } catch {
      setCopyStatus("Could not copy the plan");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-5 pt-10 sm:px-8 sm:pt-16">
      <PageHeader
        title="Plan"
        description="Put your finds in order and make a day of it."
      >
        {stops.length > 0 && (
          <div className="flex items-center gap-4">
            <button type="button" onClick={copyPlan} className="btn-secondary">
              Copy plan
            </button>
            <span role="status" className="text-sm text-muted empty:-ml-4">
              {copyStatus}
            </span>
          </div>
        )}
      </PageHeader>

      <div className="mt-10">
        {!ready || loading ? (
          <p className="py-16 text-center text-sm text-muted">
            Loading your plan...
          </p>
        ) : error ? (
          <p
            role="alert"
            className="panel p-6 text-sm text-red-800"
          >
            Could not load your plan: {error}
          </p>
        ) : (
          <>
            {items.length === 0 && (
              <EmptyState
                icon={<PlanIcon className="h-7 w-7" />}
                title="Your plan is open"
                description={
                  suggestions.length > 0
                    ? "Start with something you saved below."
                    : "A great day out, in three small steps."
                }
              >
                {suggestions.length === 0 && (
                  <>
                    <ol className="mx-auto grid max-w-2xl gap-6 text-left sm:grid-cols-3 sm:text-center">
                      {STEPS.map(({ title, text }, index) => (
                        <li
                          key={title}
                          className="flex gap-4 sm:block sm:border-l sm:border-sand sm:px-4 sm:first:border-l-0"
                        >
                          <span className="w-5 shrink-0 font-display text-2xl italic text-gold-deep">
                            {index + 1}
                          </span>
                          <span>
                            <span className="block type-card sm:mt-1">
                              {title}
                            </span>
                            <span className="mt-1 block text-sm leading-6 text-muted">
                              {text}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ol>
                    <Link href="/" className="btn-primary mt-9">
                      Discover events
                    </Link>
                  </>
                )}
              </EmptyState>
            )}

            <div className="space-y-12">
              {days.map(([day, dayStops]) => (
                <section key={day}>
                  <h2 className="type-feature">
                    {day}
                  </h2>
                  <ul className="relative mt-5 space-y-5 border-l border-gold/60 pl-6 sm:pl-9">
                    {dayStops.map(({ listing, note }) => (
                      <li
                        key={listing.id}
                        className="relative grid grid-cols-[76px_minmax(0,1fr)] gap-4 panel p-4 shadow-card sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-6 sm:p-6"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-6 top-9 h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-ivory bg-gold ring-1 ring-gold sm:-left-9"
                        />
                        <Link
                          href={`/events/${listing.id}`}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="relative block aspect-[4/5] self-start overflow-hidden rounded-2xl bg-cream"
                        >
                          <ListingImage
                            src={listing.image_url}
                            title={listing.title}
                            category={listing.category}
                            sizes="300px"
                          />
                        </Link>

                        <div className="min-w-0">
                          <p className="text-sm text-gold-deep">
                            {now && hasExpired(listing, now)
                              ? "Ended"
                              : formatWhen(listing, now)}
                          </p>
                          <h3 className="mt-1 type-card">
                            <Link
                              href={`/events/${listing.id}`}
                              className="decoration-gold underline-offset-4 hover:underline"
                            >
                              {listing.title}
                            </Link>
                          </h3>
                          <p className="mt-1 text-sm text-muted">
                            {formatVenue(listing)}
                          </p>
                          <textarea
                            value={note}
                            onChange={(event) =>
                              setPlanNote(listing.id, event.target.value)
                            }
                            rows={2}
                            placeholder="Who's coming, where to meet"
                            aria-label={`Note for ${listing.title}`}
                            className="mt-4 block w-full resize-y rounded-xl border border-sand bg-paper px-3.5 py-2.5 text-base outline-none placeholder:text-muted focus:border-gold sm:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => removeFromPlan(listing.id)}
                            className="mt-2 min-h-10 text-sm text-muted transition-colors hover:text-ink"
                          >
                            Remove from plan
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            {unavailable.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center justify-between gap-3 panel px-5 py-4 text-sm text-muted">
                <p>
                  {unavailable.length}{" "}
                  {unavailable.length === 1
                    ? "planned listing is"
                    : "planned listings are"}{" "}
                  no longer available.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    unavailable.forEach((item) => removeFromPlan(item.id))
                  }
                  className="min-h-10 text-ink link-gold"
                >
                  Remove from plan
                </button>
              </div>
            )}

            {suggestions.length > 0 && (
              <section className="mt-16">
                <h2 className="type-feature">From your saved list</h2>
                <ul className="mt-4 divide-y divide-sand border-y border-sand">
                  {suggestions.map((listing) => (
                    <li
                      key={listing.id}
                      className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4 [&_.btn-secondary]:px-4 [&_.btn-secondary]:py-2"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-cream">
                        <ListingImage
                          src={listing.image_url}
                          title=""
                          category="LIZT"
                          sizes="130px"
                        />
                      </div>
                      <div className="min-w-0 flex-1 basis-40">
                        <Link
                          href={`/events/${listing.id}`}
                          className="decoration-gold underline-offset-4 hover:underline"
                        >
                          {listing.title}
                        </Link>
                        <p className="text-sm text-muted">
                          {formatWhen(listing, now)}
                        </p>
                      </div>
                      <PlanButton id={listing.id} />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
