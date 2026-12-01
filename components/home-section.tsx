"use client";

import { ListingCard } from "@/components/listing-card";
import type { Listing } from "@/lib/listings";

// A heading with a row of photos that scrolls sideways when it overflows.
export function HomeSection({
  title,
  description,
  listings,
  now,
  onOpen,
}: {
  title: string;
  description: string;
  listings: Listing[];
  now: Date | null;
  onOpen: (listing: Listing) => void;
}) {
  return (
    <section className="section-gap mx-auto max-w-7xl px-5 sm:px-8">
      <h2 className="type-section">{title}</h2>
      <p className="mt-2 text-sm text-muted">{description}</p>

      <ul className="no-scrollbar -mx-5 mt-4 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 pt-3 sm:-mx-8 sm:scroll-px-8 sm:gap-6 sm:px-8">
        {listings.map((listing) => (
          <li
            key={listing.id}
            className="w-[60vw] max-w-64 shrink-0 snap-start lg:w-[17.5rem] lg:max-w-none"
          >
            <ListingCard
              listing={listing}
              now={now}
              onOpen={() => onOpen(listing)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
