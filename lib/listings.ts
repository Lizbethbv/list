import { useSyncExternalStore } from "react";

// One row of the Supabase `listings` table. Pages that select only some
// columns use Pick<Listing, ...> so the types match what was fetched.
export type Listing = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string;
  categories: string[] | null;
  listing_type: "event" | "deal";
  start_at: string | null;
  end_at: string | null;
  price_type: "free" | "paid" | "unknown";
  price_min: number | null;
  price_max: number | null;
  address: string | null;
  city: string;
  status: string;
  source_url: string | null;
};

// A listing's categories, falling back to its single main category.
export function listingCategories(
  listing: Pick<Listing, "category" | "categories">
) {
  return listing.categories?.length ? listing.categories : [listing.category];
}

export function formatLocation(listing: Pick<Listing, "address" | "city">) {
  const { address, city } = listing;
  if (!address) return city;

  // Many addresses already include the city ("..., Atlanta, GA 30303").
  return address.toLowerCase().includes(city.toLowerCase())
    ? address
    : `${address}, ${city}`;
}

// The first part of the address, which is usually the venue or street.
export function formatVenue(listing: Pick<Listing, "address" | "city">) {
  return listing.address?.split(",")[0].trim() || listing.city;
}

// Venue plus city, for short captions.
export function formatPlace(listing: Pick<Listing, "address" | "city">) {
  const venue = formatVenue(listing);
  return venue.toLowerCase().includes(listing.city.toLowerCase())
    ? venue
    : `${venue}, ${listing.city}`;
}

type Prices = Pick<Listing, "price_type" | "price_min" | "price_max">;

// Short label for cards.
export function getPriceLabel(listing: Prices) {
  if (listing.price_type === "free") return "Free";
  if (listing.price_type === "unknown") return "Price TBA";
  if (listing.price_max !== null && listing.price_max < 25) {
    return "Under $25";
  }
  if (listing.price_min !== null) return `From $${listing.price_min}`;
  return "Paid";
}

// Full price for the event page.
export function formatPrice(listing: Prices) {
  if (listing.price_type === "free") return "Free";
  if (listing.price_type === "unknown") return "Price to be announced";
  if (listing.price_min !== null && listing.price_max !== null) {
    if (listing.price_min === listing.price_max) {
      return `$${listing.price_min}`;
    }
    return `$${listing.price_min}–$${listing.price_max}`;
  }
  if (listing.price_min !== null) return `From $${listing.price_min}`;
  if (listing.price_max !== null) return `Up to $${listing.price_max}`;
  return "Paid";
}

// --- Dates ----------------------------------------------------------------

type Dates = Pick<Listing, "start_at" | "end_at">;

const DAY_MS = 24 * 60 * 60 * 1000;

// Runs for more than a day, like a holiday light show. A late night that
// ends after midnight doesn't count.
export function isMultiDay(listing: Dates) {
  if (!listing.start_at || !listing.end_at) return false;
  const length =
    new Date(listing.end_at).getTime() - new Date(listing.start_at).getTime();
  return length > DAY_MS;
}

// A multi-day run that overlaps [from, to). We only know the first and last
// day, so it may not be open on every day in between.
export function runsDuring(listing: Dates, from: Date, to: Date) {
  if (!listing.start_at || !listing.end_at || !isMultiDay(listing)) {
    return false;
  }
  return new Date(listing.start_at) < to && new Date(listing.end_at) >= from;
}

function shortDate(date: Date) {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function formatWhen(listing: Dates, now: Date | null) {
  if (!listing.start_at) return "Date to be announced";
  const start = new Date(listing.start_at);

  if (listing.end_at && isMultiDay(listing)) {
    const end = new Date(listing.end_at);
    return now && start <= now && end >= now
      ? `Now through ${shortDate(end)}`
      : `${shortDate(start)} – ${shortDate(end)}`;
  }

  return start.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// --- Current time ---------------------------------------------------------

function currentMinute() {
  return Math.floor(Date.now() / 60_000);
}

/**
 * The current time in the visitor's browser (updated each minute), or null
 * while rendering on the server, where the time would be frozen at build.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(
    subscribeToDayChange,
    currentMinute,
    () => null
  );

  return minute === null ? null : new Date(minute * 60_000);
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
}

function subscribeToDayChange(onChange: () => void) {
  // Re-check every minute so a page left open overnight rolls over.
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
}

/**
 * Today's date in the visitor's browser, or null while rendering on the
 * server. Avoids showing a build-time date that's wrong by the time the
 * page is opened.
 */
export function useToday(): Date | null {
  const key = useSyncExternalStore(
    subscribeToDayChange,
    todayKey,
    () => null
  );

  if (!key) return null;

  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month, day);
}
