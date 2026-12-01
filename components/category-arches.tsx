"use client";

import { ListingImage } from "@/components/listing-image";
import type { Listing } from "@/lib/listings";

export type CategoryTile = {
  name: string;
  count: number;
  cover: Listing;
};

// A photo in a fine gold arch frame.
export function ArchPhoto({
  src,
  fallback,
  selected = false,
}: {
  src: string | null;
  fallback: string;
  selected?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={`arch block border p-1.5 transition-colors duration-300 ${
        selected ? "border-ink" : "border-gold/60 group-hover:border-gold"
      }`}
    >
      <span className="arch relative block aspect-[3/4] overflow-hidden bg-cream">
        <ListingImage
          src={src}
          title=""
          category={fallback}
          sizes="400px"
          className="transition-transform duration-700 group-hover:scale-[1.04]"
        />
      </span>
    </span>
  );
}

// Photo doorways into each category that has something live.
export function CategoryArches({
  tiles,
  onChoose,
}: {
  tiles: CategoryTile[];
  onChoose: (category: string) => void;
}) {
  return (
    <section className="section-gap mx-auto max-w-7xl px-5 sm:px-8">
      <h2 className="type-section">Explore Atlanta</h2>

      <ul className="no-scrollbar -mx-5 mt-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 pt-2 sm:-mx-8 sm:scroll-px-8 sm:gap-6 sm:px-8">
        {tiles.map(({ name, count, cover }) => (
          <li
            key={name}
            className="w-32 shrink-0 snap-start sm:w-40 lg:min-w-32 lg:flex-1 lg:shrink"
          >
            <button
              type="button"
              onClick={() => onChoose(name)}
              className="group block w-full text-center"
            >
              <ArchPhoto src={cover.image_url} fallback="LIZT" />
              <span className="mt-3 block type-card">{name}</span>
              <span className="block text-sm text-muted">
                {count} {count === 1 ? "listing" : "listings"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
