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
  shape = "aspect-[4/5]",
  sizes = "(min-width: 1024px) 720px, 95vw",
  note,
}: {
  listing: Listing;
  now: Date | null;
  onOpen: () => void;
  shape?: string;
  sizes?: string;
  note?: string;
}) {
  return (
    <article className="group relative">
      <div
        className={`relative overflow-hidden rounded-2xl bg-cream shadow-card transition-shadow duration-300 group-hover:shadow-lift sm:rounded-3xl ${shape}`}
      >
        <ListingImage
          src={listing.image_url}
          title={listing.title}
          category={listing.category}
          sizes={sizes}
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
        <p className="label">
          {listing.listing_type === "deal" ? "Local deal" : listing.category}
        </p>
        <h3 className="mt-1 type-card">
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
        {note && <p className="text-sm text-gold-deep">{note}</p>}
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

export const MOSAIC_GRID =
  "grid grid-cols-2 items-start gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-6 lg:gap-x-8 lg:gap-y-14";

const TALL = "lg:aspect-auto lg:h-[26rem] xl:h-[30rem]";
const SQUARE = "lg:aspect-square lg:h-auto";

// fullRow: this tile has the last row to itself, on every screen size.
type Tile = { span: string; shape: string; fullRow: boolean };

// Desktop rows alternate three photos with a wide-and-tall pair, always in
// order. A short last row is widened so it still fills the page.
function desktopTiles(count: number) {
  const tiles: Omit<Tile, "fullRow">[] = [];
  let row = 0;

  while (tiles.length < count) {
    const left = count - tiles.length;
    const tall = { span: "lg:col-span-2", shape: TALL };
    const wide = { span: "lg:col-span-4", shape: TALL };

    if (left === 1) {
      tiles.push({ span: "lg:col-span-6", shape: TALL });
    } else if (row % 2 === 0) {
      if (left === 2) {
        const half = { span: "lg:col-span-3", shape: TALL };
        tiles.push(half, half);
      } else {
        tiles.push(tall, { span: "lg:col-span-2", shape: SQUARE }, tall);
      }
    } else {
      tiles.push(...(row % 4 === 1 ? [wide, tall] : [tall, wide]));
    }

    row += 1;
  }

  return tiles;
}

// Phones: two columns of mixed heights. An odd last card spans both.
function mobileTile(index: number, count: number) {
  if (count % 2 === 1 && index === count - 1) {
    return { span: "col-span-2", shape: "aspect-[3/2]" };
  }
  return {
    span: "",
    shape: index % 4 === 0 || index % 4 === 3 ? "aspect-[4/5]" : "aspect-square",
  };
}

export function mosaicTiles(count: number): Tile[] {
  return desktopTiles(count).map((desktop, index) => {
    const mobile = mobileTile(index, count);
    return {
      span: `${mobile.span} ${desktop.span}`,
      shape: `${mobile.shape} ${desktop.shape}`,
      fullRow:
        mobile.span === "col-span-2" && desktop.span === "lg:col-span-6",
    };
  });
}
