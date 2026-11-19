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

export function formatLocation(
  listing: Pick<Listing, "address" | "city">
) {
  return listing.address
    ? `${listing.address}, ${listing.city}`
    : listing.city;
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
