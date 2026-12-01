"use client";

import { SaveHeart } from "@/components/listing-actions";
import { ListingCard } from "@/components/listing-card";
import { ListingImage } from "@/components/listing-image";
import { ArrowRightIcon } from "@/components/icons";
import type { EditorialSection } from "@/lib/discover";
import { formatVenue, formatWhen, type Listing } from "@/lib/listings";

/**
 * One curated section. "row" is a strip of photos; "story" gives the first
 * listing a large photo and lists the rest beside it. Two listings always
 * sit side by side so they fill the page.
 */
export function HomeSection({
  section,
  layout,
  now,
  onOpen,
  onSeeAll,
}: {
  section: EditorialSection;
  layout: "row" | "story";
  now: Date | null;
  onOpen: (listing: Listing) => void;
  onSeeAll?: () => void;
}) {
  const { title, description, listings, seeAll } = section;

  return (
    <section className="section-gap mx-auto max-w-7xl px-5 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h2 className="type-section">{title}</h2>
          <p className="mt-2 text-sm text-muted">{description}</p>
        </div>
        {onSeeAll && (
          <button
            type="button"
            onClick={onSeeAll}
            className="min-h-10 text-sm text-charcoal link-gold"
          >
            {seeAll}
          </button>
        )}
      </div>

      {layout === "story" ? (
        <Story listings={listings} now={now} onOpen={onOpen} />
      ) : (
        <CardRow listings={listings} now={now} onOpen={onOpen} />
      )}
    </section>
  );
}

// Two listings side by side, or a row of photos that scrolls sideways.
export function CardRow({
  listings,
  now,
  onOpen,
}: {
  listings: Listing[];
  now: Date | null;
  onOpen: (listing: Listing) => void;
}) {
  if (listings.length === 2) {
    return (
      <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
        {listings.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            now={now}
            onOpen={() => onOpen(listing)}
            shape="aspect-[4/5] sm:aspect-[3/2]"
            sizes="(min-width: 640px) 800px, 100vw"
          />
        ))}
      </div>
    );
  }

  return (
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
  );
}

function Story({
  listings,
  now,
  onOpen,
}: {
  listings: Listing[];
  now: Date | null;
  onOpen: (listing: Listing) => void;
}) {
  const [lead, ...rest] = listings;

  return (
    <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <ListingCard
        listing={lead}
        now={now}
        onOpen={() => onOpen(lead)}
        shape="aspect-[4/3]"
        sizes="(min-width: 1024px) 900px, 130vw"
      />

      <ul className="divide-y divide-sand border-y border-sand lg:self-start">
        {rest.map((listing) => (
          <li
            key={listing.id}
            className="group relative flex items-center gap-4 py-4 sm:gap-5"
          >
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream">
              <ListingImage
                src={listing.image_url}
                title=""
                category="LIZT"
                sizes="160px"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="label">{listing.category}</p>
              <h3 className="mt-0.5 type-card">
                <button
                  type="button"
                  onClick={() => onOpen(listing)}
                  className="text-left after:absolute after:inset-0 after:content-['']"
                >
                  <span className="line-clamp-2">{listing.title}</span>
                </button>
              </h3>
              <p className="truncate text-sm text-muted">
                {formatWhen(listing, now)}, {formatVenue(listing)}
              </p>
            </div>
            <div className="relative z-10 shrink-0">
              <SaveHeart id={listing.id} title={listing.title} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// A single listing given a full editorial spread.
export function ListingSpread({
  listing,
  now,
  onOpen,
  note,
}: {
  listing: Listing;
  now: Date | null;
  onOpen: () => void;
  note?: string;
}) {
  return (
    <article className="group relative overflow-hidden rounded-3xl border border-sand bg-paper shadow-card transition-shadow duration-300 hover:shadow-lift md:grid md:grid-cols-[1.2fr_1fr]">
      <div className="relative aspect-[3/2] overflow-hidden bg-cream md:aspect-auto md:min-h-[26rem]">
        <ListingImage
          src={listing.image_url}
          title={listing.title}
          category={listing.category}
          sizes="(min-width: 768px) 1000px, 120vw"
          className="transition-transform duration-1000 group-hover:scale-[1.02]"
        />
      </div>
      <div className="absolute right-3 top-3 z-10 sm:right-4 sm:top-4">
        <SaveHeart id={listing.id} title={listing.title} />
      </div>

      <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-12">
        <p className="label">
          {listing.listing_type === "deal" ? "Local deal" : listing.category}
        </p>
        <h3 className="mt-3 type-section">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:content-['']"
          >
            {listing.title}
          </button>
        </h3>
        <span className="gold-rule mt-5" />
        {listing.description && (
          <p className="mt-5 line-clamp-4 leading-7 text-muted">
            {listing.description}
          </p>
        )}
        <p className="mt-5 text-sm text-charcoal">{formatWhen(listing, now)}</p>
        {note && <p className="text-sm text-gold-deep">{note}</p>}
        <p className="text-sm text-muted">{formatVenue(listing)}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm text-ink">
          View details
          <ArrowRightIcon className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
