import Link from "next/link";
import { ListingImage } from "@/components/listing-image";
import { formatPlace, formatWhen, type Listing } from "@/lib/listings";

export type LinkCardListing = Pick<
  Listing,
  | "id"
  | "title"
  | "image_url"
  | "category"
  | "listing_type"
  | "start_at"
  | "end_at"
  | "address"
  | "city"
>;

// A photo card that opens the listing's own page.
export function ListingLinkCard({
  listing,
  now,
  shape = "aspect-[4/5]",
  children,
}: {
  listing: LinkCardListing;
  now: Date | null;
  shape?: string;
  children?: React.ReactNode;
}) {
  return (
    <article className="min-w-0">
      <Link href={`/events/${listing.id}`} className="group block">
        <div
          className={`relative overflow-hidden rounded-2xl bg-cream shadow-card transition-shadow duration-300 group-hover:shadow-lift sm:rounded-3xl ${shape}`}
        >
          <ListingImage
            src={listing.image_url}
            title={listing.title}
            category={listing.category}
            sizes="(min-width: 1024px) 1000px, 100vw"
            className="transition-transform duration-700 group-hover:scale-[1.03]"
          />
        </div>
        <p className="mt-4 label">
          {listing.listing_type === "deal"
            ? "Local deal"
            : listing.category || "Event"}
        </p>
        <h2 className="mt-1 line-clamp-3 type-card">{listing.title}</h2>
        <p className="mt-1.5 text-sm text-charcoal">
          {formatWhen(listing, now)}
        </p>
        <p className="truncate text-sm text-muted">{formatPlace(listing)}</p>
      </Link>
      {children}
    </article>
  );
}
