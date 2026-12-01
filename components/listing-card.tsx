"use client";

import { SaveHeart } from "@/components/listing-actions";
import { ListingImage } from "@/components/listing-image";
import {
  formatVenue,
  formatWhen,
  getPriceLabel,
  type Listing,
} from "@/lib/listings";

export function ListingCard({
  listing,
  now,
  onOpen,
}: {
  listing: Listing;
  now: Date | null;
  onOpen: () => void;
}) {
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream shadow-card transition-shadow duration-300 group-hover:shadow-lift sm:rounded-3xl">
        <ListingImage
          src={listing.image_url}
          title={listing.title}
          category={listing.category}
          sizes="(min-width: 1024px) 720px, 95vw"
          className="transition-transform duration-700 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-3 left-3 rounded-full bg-paper/95 px-2.5 py-1 text-[11px] font-medium sm:text-xs">
          {getPriceLabel(listing)}
        </span>
      </div>

      {/* Above the stretched title button, so it stays clickable. */}
      <div className="absolute right-2.5 top-2.5 z-10 sm:right-3 sm:top-3">
        <SaveHeart id={listing.id} title={listing.title} />
      </div>

      <div className="px-0.5 pt-3.5 sm:px-1 sm:pt-4">
        <p className="text-xs text-gold-deep">
          {listing.listing_type === "deal" ? "Local deal" : listing.category}
        </p>
        <h3 className="mt-1 font-display text-lg leading-snug sm:text-xl">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:content-['']"
          >
            <span className="line-clamp-3">{listing.title}</span>
          </button>
        </h3>
        <p className="mt-1.5 text-sm text-charcoal">
          {formatWhen(listing, now)}
        </p>
        <p className="truncate text-sm text-muted">{formatVenue(listing)}</p>
      </div>
    </article>
  );
}

export function CardSkeletons() {
  return Array.from({ length: 6 }, (_, index) => (
    <div key={index} aria-hidden="true" className="animate-pulse">
      <div className="aspect-[4/5] rounded-2xl bg-cream sm:rounded-3xl" />
      <div className="mt-4 h-4 w-3/4 rounded bg-cream" />
      <div className="mt-2 h-3 w-1/2 rounded bg-cream" />
    </div>
  ));
}

// Tall grid with the middle column set lower, like a magazine spread.
export const CARD_GRID =
  "grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 lg:gap-x-8 lg:[&>*:nth-child(3n+2)]:translate-y-12";
